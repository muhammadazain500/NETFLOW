from concurrent.futures import ThreadPoolExecutor

import pytest
from conftest import BASE, seed_dataset, seed_replay
from fastapi.testclient import TestClient

from app.main import create_app


def test_health_origin_host_and_sanitized_errors(service):
    client, database = service
    assert client.get("/api/health").json() == {"status": "ok", "database": "ready"}
    for headers in [
        {"Origin": "https://untrusted.example"},
        {"Origin": "null"},
        {"Host": "external.example:8000"},
        {"Sec-Fetch-Site": "cross-site"},
    ]:
        result = client.patch(
            "/api/preferences", json={"timezone": "Asia/Karachi"}, headers=headers
        )
        assert result.status_code == 403 and result.json()["code"] == "LOCAL_ONLY"
    assert client.get("/api/preferences").json()["timezone"] == "UTC"
    origin = "http://127.0.0.1:5173"
    preflight = client.options(
        "/api/preferences",
        headers={"Origin": origin, "Access-Control-Request-Method": "PATCH"},
    )
    assert (
        preflight.status_code == 200
        and preflight.headers["access-control-allow-origin"] == origin
    )
    assert client.get("/api/unknown").json()["code"] == "NOT_FOUND"
    result = client.patch(
        "/api/preferences",
        content=b"{bad",
        headers={"Content-Type": "application/json"},
    )
    assert result.status_code == 400 and result.json()["code"] == "INVALID_JSON"
    database.path.rename(database.path.with_suffix(".moved"))
    result = client.get("/api/health")
    assert result.status_code == 503 and result.json()["code"] == "STORAGE_UNAVAILABLE"
    assert str(database.path) not in result.text and not database.path.exists()


@pytest.mark.parametrize(
    "patch",
    [
        {"timezone": "Private/fixture-sentinel"},
        {"byte_units": None},
        {"rate_units": "Mbps"},
        {"refresh_seconds": True},
        {"refresh_seconds": 3},
        {"retention_days": -1},
        {"retention_days": "2"},
        {"private_field": "fixture-sentinel"},
    ],
)
def test_invalid_preferences_atomic_and_redacted(service, patch):
    client, _ = service
    result = client.patch("/api/preferences", json={"row_density": "compact", **patch})
    assert result.status_code == 422
    assert (
        result.json()["code"] == "INVALID_INPUT"
        and "fixture-sentinel" not in result.text
    )
    assert client.get("/api/preferences").json()["row_density"] == "comfortable"


def test_preferences_survive_restart_and_reset(tmp_path):
    path = tmp_path / "state.db"
    with TestClient(create_app(path), base_url=BASE) as client:
        defaults = client.get("/api/preferences").json()
        with ThreadPoolExecutor(2) as pool:
            results = list(
                pool.map(
                    lambda change: client.patch("/api/preferences", json=change),
                    [{"byte_units": "IEC"}, {"timezone": "Asia/Karachi"}],
                )
            )
        assert all(result.status_code == 200 for result in results)
        result = client.patch("/api/preferences", json={"retention_days": 5}).json()
        assert result["effective_retention_days"] == 0 and result["retention_days"] == 5
    with TestClient(create_app(path), base_url=BASE) as client:
        saved = client.get("/api/preferences").json()
        assert saved["byte_units"] == "IEC" and saved["timezone"] == "Asia/Karachi"
        assert client.post("/api/preferences/reset").json() == defaults


def test_history_sort_pagination_details_and_input_validation(service):
    client, database = service
    with database.connect(write=True) as db:
        seed_dataset(db)
        seed_dataset(db, "another")
        db.execute("""INSERT INTO imports(id, display_name, created_at, finished_at, status,
                      file_bytes, error_code) VALUES ('failed','fixture',3000000,4000000,'failed',0,'INVALID_FORMAT')""")
    page = client.get("/api/imports?page_size=1").json()
    assert page["total"] == 3 and page["items"][0]["error_code"] == "INVALID_FORMAT"
    assert client.get("/api/imports/import-sample").json()["warning_samples"] == []
    assert (
        client.get("/api/datasets?page=2&page_size=1").json()["items"][0]["id"]
        == "sample"
    )
    assert (
        client.get("/api/datasets/sample").json()["start_time"]
        == "1970-01-01T00:00:01Z"
    )
    assert client.get("/api/datasets?page=99999").json()["items"] == []
    for query in ("page=0", "page_size=101", "unexpected=1"):
        assert client.get("/api/imports?" + query).status_code == 422
    assert client.get("/api/sessions?mode=unknown").status_code == 422


def test_delete_guards_cascade_and_isolation(service):
    client, database = service
    with database.connect(write=True) as db:
        seed_dataset(db)
        seed_dataset(db, "keep")
        seed_replay(db)
    assert client.get("/api/datasets/sample").json()["can_delete"] is False
    assert client.get("/api/datasets/keep").json()["can_delete"] is True
    assert client.delete("/api/datasets/sample").status_code == 409
    assert client.delete("/api/sessions/replay").status_code == 409
    with database.connect(write=True) as db:
        db.execute(
            "UPDATE sessions SET status='completed', ended_at=2000000 WHERE id='replay'"
        )
    assert client.delete("/api/datasets/sample").status_code == 204
    assert client.delete("/api/datasets/sample").status_code == 404
    assert client.get("/api/imports/import-sample").status_code == 404
    assert client.get("/api/datasets/keep").status_code == 200
    assert client.get("/api/sessions").json()["total"] == 0
    with database.connect() as db:
        assert db.execute("SELECT count(*) FROM records").fetchone()[0] == 1
