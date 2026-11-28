import sqlite3
import time

import pytest
from conftest import BASE, seed_dataset, seed_live, seed_replay
from fastapi.testclient import TestClient

from app.main import create_app
from app.models import now_us
from app.services.lifecycle import DAY_US


def test_expired_session_removed_even_when_delete_returns_missing(service):
    client, database = service
    client.patch("/api/preferences", json={"retention_days": 1})
    with database.connect(write=True) as db:
        seed_live(db, ttl=1)
    assert client.delete("/api/sessions/window-test").status_code == 404
    with database.connect() as db:
        assert db.execute("SELECT count(*) FROM session_metrics").fetchone()[0] == 0


def test_shorter_policy_never_extends_existing_deadline(service):
    client, database = service
    client.patch("/api/preferences", json={"retention_days": 7})
    with database.connect(write=True) as db:
        seed_dataset(db)
        start = seed_live(db, ttl=4 * DAY_US)
    for days in (2, 5):
        client.patch("/api/preferences", json={"retention_days": days})
        with database.connect() as db:
            assert (
                db.execute("SELECT retention_until FROM sessions").fetchone()[0]
                == start + 2 * DAY_US
            )
    client.post("/api/preferences/reset")
    assert client.get("/api/sessions").json()["items"] == []
    assert client.get("/api/datasets/sample").status_code == 200
    with database.connect() as db:
        assert db.execute("SELECT count(*) FROM session_metrics").fetchone()[0] == 0


def test_expiry_before_read_and_during_idle_time(tmp_path, monkeypatch):
    monkeypatch.setattr("app.main.SWEEP_SECONDS", 0.05)
    app = create_app(tmp_path / "state.db")
    with TestClient(app, base_url=BASE) as client:
        client.patch("/api/preferences", json={"retention_days": 1})
        with app.state.database.connect(write=True) as db:
            seed_live(db, ttl=1)
        assert client.get("/api/sessions?mode=live").json()["total"] == 0
        with app.state.database.connect(write=True) as db:
            seed_live(db, "soon", ttl=1100000)
        deadline = time.monotonic() + 3
        while time.monotonic() < deadline:
            with app.state.database.connect() as db:
                if not db.execute("SELECT 1 FROM sessions").fetchone():
                    break
            time.sleep(0.025)
        with app.state.database.connect() as db:
            assert db.execute("SELECT count(*) FROM session_metrics").fetchone()[0] == 0


def test_restart_recovers_jobs_releases_replay_and_expires_old_sessions(tmp_path):
    path = tmp_path / "state.sqlite3"
    app = create_app(path)
    with TestClient(app, base_url=BASE) as client:
        client.patch("/api/preferences", json={"retention_days": 3})
        with app.state.database.connect(write=True) as db:
            seed_dataset(db)
            seed_replay(db)
            start = seed_live(db)
            seed_live(db, "expired", ttl=1, started=now_us() - 1000000)
            db.execute("""INSERT INTO imports (id,display_name,created_at,status,file_bytes)
                          VALUES ('unfinished','sample',1,'parsing',40)""")
    with TestClient(create_app(path), base_url=BASE) as client:
        imported = client.get("/api/imports/unfinished").json()
        assert (
            imported["status"] == "failed"
            and imported["error_code"] == "IMPORT_INTERRUPTED"
        )
        sessions = client.get("/api/sessions").json()["items"]
        assert {row["id"] for row in sessions} == {"window-test", "replay"}
        assert all(row["end_reason"] == "SERVICE_RESTARTED" for row in sessions)
        with app.state.database.connect() as db:
            assert (
                db.execute(
                    "SELECT ended_at FROM sessions WHERE mode='live'"
                ).fetchone()[0]
                == start + 500000
            )
        assert client.delete("/api/sessions/window-test").status_code == 204
        assert client.delete("/api/datasets/sample").status_code == 204


def test_retained_session_requires_permission_reference_and_bounded_deadline(service):
    client, database = service
    with pytest.raises(sqlite3.IntegrityError), database.connect(write=True) as db:
        seed_live(db)
    client.patch("/api/preferences", json={"retention_days": 1})
    with pytest.raises(sqlite3.IntegrityError), database.connect(write=True) as db:
        seed_live(db, ttl=2 * DAY_US)
    with database.connect(write=True) as db:
        seed_live(db)
        with pytest.raises(sqlite3.IntegrityError):
            db.execute("UPDATE sessions SET retention_until = retention_until + 1")
        with pytest.raises(sqlite3.IntegrityError):
            db.execute("UPDATE sessions SET approved_policy_ref = NULL")
