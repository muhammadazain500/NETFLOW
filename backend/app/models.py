"""SQLite connections and ordered, transactional schema migrations."""

import sqlite3
import time
from contextlib import closing, contextmanager
from datetime import UTC, datetime, timedelta
from pathlib import Path

MIGRATIONS = Path(__file__).with_name("migrations")
DEFAULT_DB = Path(__file__).resolve().parents[2] / "data/runtime/netflow.sqlite3"
EPOCH = datetime(1970, 1, 1, tzinfo=UTC)


def now_us() -> int:
    return time.time_ns() // 1000


def iso_time(microseconds: int | None) -> str | None:
    if microseconds is None:
        return None
    return (
        (EPOCH + timedelta(microseconds=microseconds))
        .isoformat()
        .replace("+00:00", "Z")
    )


class Database:
    def __init__(self, path: Path):
        self.path = path.resolve()

    @contextmanager
    def connect(self, *, write=False, create=False):
        mode = "rwc" if create else "rw"
        uri = f"{self.path.as_uri()}?mode={mode}"
        with closing(
            sqlite3.connect(uri, uri=True, timeout=5, isolation_level=None)
        ) as db:
            db.row_factory = sqlite3.Row
            db.execute("PRAGMA foreign_keys = ON")
            db.execute("BEGIN IMMEDIATE" if write else "BEGIN")
            with db:
                yield db

    def migrate(self, directory: Path = MIGRATIONS):
        self.path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        scripts = sorted(directory.glob("*.sql"))
        with self.connect(write=True, create=True) as db:
            current = db.execute("PRAGMA user_version").fetchone()[0]
            if not scripts or current > len(scripts):
                raise RuntimeError("Unsupported database schema version.")
            for version, script in enumerate(scripts, start=1):
                if int(script.name.split("_", 1)[0]) != version:
                    raise RuntimeError("Missing or unordered database migration.")
                if version <= current:
                    continue
                statement = ""
                for line in script.read_text().splitlines(keepends=True):
                    statement += line
                    if sqlite3.complete_statement(statement):
                        db.execute(statement)
                        statement = ""
                if statement.strip():
                    raise RuntimeError("Incomplete migration statement.")
                db.execute(f"PRAGMA user_version = {version}")
