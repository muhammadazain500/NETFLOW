import shutil
import sqlite3
from concurrent.futures import ThreadPoolExecutor

import pytest
from conftest import seed_dataset, seed_replay

from app.models import MIGRATIONS, Database


def test_repeated_and_concurrent_migration(tmp_path):
    database = Database(tmp_path / "db")
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(lambda _: database.migrate(), range(2)))
    with database.connect(write=True) as db:
        seed_dataset(db)
    database.migrate()
    with database.connect() as db:
        assert db.execute("PRAGMA user_version").fetchone()[0] == 1
        assert db.execute("SELECT count(*) FROM records").fetchone()[0] == 1
        assert db.execute("PRAGMA foreign_keys").fetchone()[0] == 1
        assert {r[1] for r in db.execute("PRAGMA index_list(records)")} >= {
            "records_time",
            "records_protocol",
            "records_src",
            "records_dst",
        }


def test_failed_upgrade_rolls_back_schema_and_data(tmp_path):
    database = Database(tmp_path / "db")
    database.migrate()
    scripts = tmp_path / "migrations"
    shutil.copytree(MIGRATIONS, scripts)
    extra = scripts / "002_change.sql"
    extra.write_text(
        "CREATE TABLE intermediate(id INTEGER);\nINSERT INTO preferences(id) VALUES(1);\n"
    )
    with pytest.raises(sqlite3.IntegrityError):
        database.migrate(scripts)
    with database.connect() as db:
        assert db.execute("PRAGMA user_version").fetchone()[0] == 1
        assert (
            db.execute(
                "SELECT count(*) FROM sqlite_master WHERE name='intermediate'"
            ).fetchone()[0]
            == 0
        )
    extra.write_text("CREATE TABLE finished(id INTEGER);\n")
    database.migrate(scripts)
    with pytest.raises(RuntimeError, match="Unsupported"):
        database.migrate()


def test_constraints_and_transactions(service):
    _, database = service
    with database.connect(write=True) as db:
        seed_dataset(db)
        seed_replay(db)
        for query in (
            "UPDATE records SET dataset_id='missing'",
            "UPDATE records SET protocol=256",
            "UPDATE records SET dst_port=65536",
            "UPDATE records SET packets=-1",
            "UPDATE records SET bytes=1.5",
            "INSERT INTO preferences(id) VALUES(1)",
            "INSERT INTO session_metrics VALUES('replay',1,2,5,1,NULL,NULL)",
        ):
            with pytest.raises(sqlite3.IntegrityError):
                db.execute(query)
    with pytest.raises(sqlite3.IntegrityError), database.connect(write=True) as db:
        db.execute("UPDATE records SET bytes=1")
        db.execute("UPDATE records SET end_time=0")
    with database.connect() as db:
        assert db.execute("SELECT bytes FROM records").fetchone()[0] == 1000
