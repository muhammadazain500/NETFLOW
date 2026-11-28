"""Removal and retention operations run inside the caller's write transaction."""

import sqlite3

DAY_US = 86_400_000_000


def purge_expired(db: sqlite3.Connection, now: int):
    db.execute("DELETE FROM sessions WHERE retention_until <= ?", (now,))


def apply_retention(db, days, now):
    if days == 0:
        db.execute("DELETE FROM sessions WHERE mode = 'live'")
    else:
        db.execute(
            """UPDATE sessions SET retention_until = min(retention_until, started_at + ? * ?)
               WHERE mode = 'live'""",
            (days, DAY_US),
        )
        purge_expired(db, now)


def recover(db, now):
    days = db.execute("SELECT retention_days FROM preferences WHERE id = 1").fetchone()[
        0
    ]
    apply_retention(db, days, now)
    db.execute(
        """UPDATE imports SET status = 'failed', finished_at = ?, error_code = 'IMPORT_INTERRUPTED'
           WHERE status IN ('queued', 'parsing')""",
        (now,),
    )
    db.execute(
        """UPDATE sessions SET status = 'error', end_reason = 'SERVICE_RESTARTED',
           ended_at = CASE WHEN mode = 'live' THEN max(started_at, coalesce(
              (SELECT max(window_end) FROM session_metrics WHERE session_id = sessions.id), started_at))
              ELSE max(started_at, ?) END
           WHERE ended_at IS NULL""",
        (now,),
    )
