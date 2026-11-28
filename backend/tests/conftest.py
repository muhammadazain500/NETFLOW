from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.models import now_us
from app.services.lifecycle import DAY_US

BASE = "http://127.0.0.1:8000"


@pytest.fixture
def service(tmp_path: Path):
    app = create_app(tmp_path / "netflow.sqlite3")
    with TestClient(app, base_url=BASE) as client:
        yield client, app.state.database


def seed_dataset(db, name="sample"):
    db.execute(
        """INSERT INTO datasets (id, name, source_type, format, imported_at, valid_count,
                  rejected_count, start_time, end_time, byte_basis, record_kind)
                  VALUES (?, ?, 'offline','csv', 1000000, 1, 0, 1000000, 2000000, 'reported','flow')""",
        (name, name + ".csv"),
    )
    db.execute(
        """INSERT INTO records (dataset_id, start_time, end_time, src_ip, dst_ip, src_port,
                  dst_port, protocol, bytes, packets) VALUES (?,1000000,2000000,
                  '192.0.2.1','192.0.2.2',50000,443,6,1000,2)""",
        (name,),
    )
    db.execute(
        """INSERT INTO imports (id, dataset_id, display_name, format, created_at,
                  finished_at, status, file_bytes, bytes_read, valid_count)
                  VALUES (?, ?, 'example.csv', 'csv', 1000000, 2000000, 'ready', 90, 90, 1)""",
        ("import-" + name, name),
    )


def seed_replay(db, status="paused"):
    db.execute(
        """INSERT INTO sessions (id, source_label, mode, status, started_at, ended_at,
                  dataset_id, byte_basis, origin) VALUES ('replay','Synthetic test','replay',
                  ?, 1000000, ?, 'sample', 'reported', 'offline')""",
        (status, 2000000 if status == "completed" else None),
    )


def seed_live(db, session_id="window-test", ttl=DAY_US, started=None):
    # Database-only synthetic fixture for lifecycle tests. No telemetry adapter runs.
    started = now_us() - 1000000 if started is None else started
    db.execute(
        """INSERT INTO sessions (id, source_label, mode, status, started_at,
                  retention_until, byte_basis, origin, approved_policy_ref)
                  VALUES (?, 'Synthetic aggregate fixture', 'live', 'active', ?, ?, 'test', 'live', 'fixture-policy')""",
        (session_id, started, started + ttl),
    )
    db.execute(
        """INSERT INTO session_metrics(session_id,window_start,window_end,bytes,packets)
                  VALUES(?,?,?,100,1)""",
        (session_id, started, started + 500000),
    )
    return started
