import json
from typing import Annotated

from fastapi import APIRouter, Query, Request, Response

from ..errors import ApiError
from ..models import iso_time, now_us
from ..schemas import Pagination, PreferencePatch, SessionQuery
from ..services.lifecycle import apply_retention, purge_expired

router = APIRouter(prefix="/api")


@router.get("/health")
def health(request: Request):
    with request.app.state.database.connect() as db:
        if db.execute("SELECT 1 FROM preferences WHERE id = 1").fetchone() is None:
            raise ApiError(503, "STORAGE_UNAVAILABLE", "Local storage is unavailable.")
    return {"status": "ok", "database": "ready"}


def preferences(db):
    row = db.execute("SELECT * FROM preferences WHERE id = 1").fetchone()
    # No approved live producer is configured in Phase 3.
    return {
        **{name: row[name] for name in PreferencePatch.model_fields},
        "effective_retention_days": 0,
    }


@router.get("/preferences")
def get_preferences(request: Request):
    with request.app.state.database.connect() as db:
        return preferences(db)


def save_preferences(request, changes):
    with request.app.state.database.connect(write=True) as db:
        if changes:
            # Keys originate exclusively from PreferencePatch.model_fields.
            columns = ", ".join(f"{name} = ?" for name in changes)
            db.execute(
                f"UPDATE preferences SET {columns} WHERE id = 1",
                tuple(changes.values()),
            )
        if "retention_days" in changes:
            apply_retention(db, changes["retention_days"], now_us())
        return preferences(db)


@router.patch("/preferences")
def patch_preferences(request: Request, patch: PreferencePatch):
    return save_preferences(request, patch.model_dump(exclude_unset=True))


@router.post("/preferences/reset")
def reset_preferences(request: Request):
    return save_preferences(request, PreferencePatch().model_dump())


def dataset_item(row):
    result = dict(row)
    for key in ("imported_at", "start_time", "end_time"):
        result[key] = iso_time(result[key])
    result["capabilities"] = {
        "record_detail": True,
        "packet_sizes": row["record_kind"] == "packet",
    }
    return result


def import_item(row):
    result = dict(row)
    for key in ("created_at", "finished_at"):
        result[key] = iso_time(result[key])
    for key in ("warning_counts", "warning_samples"):
        result[key] = json.loads(result[key])
    return result


def session_item(row):
    result = dict(row)
    for key in ("started_at", "ended_at", "retention_until"):
        result[key] = iso_time(result[key])
    return result


# Column and ordering expressions are private constants. No arbitrary query
# parameter becomes a column, table or sort expression.
DATASET_COLUMNS = "id, name, source_type, format, imported_at, valid_count, rejected_count, start_time, end_time, byte_basis, record_kind, demo_version, seed"
IMPORT_COLUMNS = "id, dataset_id, display_name, format, created_at, finished_at, status, file_bytes, bytes_read, valid_count, rejected_count, warning_counts, warning_samples, error_code"
SESSION_COLUMNS = "id, dataset_id, source_label, mode, status, origin, byte_basis, started_at, ended_at, retention_until, end_reason"


def list_page(db, table, columns, ordering, page, format_row, where="", args=()):
    total = db.execute(f"SELECT count(*) FROM {table} {where}", args).fetchone()[0]
    rows = db.execute(
        f"SELECT {columns} FROM {table} {where} ORDER BY {ordering} DESC, id LIMIT ? OFFSET ?",
        (*args, page.page_size, min(total, (page.page - 1) * page.page_size)),
    )
    return {
        "items": [format_row(row) for row in rows],
        "page": page.page,
        "page_size": page.page_size,
        "total": total,
    }


def find(db, table, columns, resource_id):
    row = db.execute(
        f"SELECT {columns} FROM {table} WHERE id = ?", (resource_id,)
    ).fetchone()
    if row is None:
        raise ApiError(404, "NOT_FOUND", "The requested resource is unavailable.")
    return row


@router.get("/datasets")
def datasets(request: Request, page: Annotated[Pagination, Query()]):
    with request.app.state.database.connect() as db:
        return list_page(
            db, "datasets", DATASET_COLUMNS, "imported_at", page, dataset_item
        )


@router.get("/datasets/{dataset_id}")
def dataset(request: Request, dataset_id: str):
    with request.app.state.database.connect() as db:
        item = dataset_item(find(db, "datasets", DATASET_COLUMNS, dataset_id))
        item["can_delete"] = not replay_uses_dataset(db, dataset_id)
        return item


@router.get("/imports")
def imports(request: Request, page: Annotated[Pagination, Query()]):
    with request.app.state.database.connect() as db:
        return list_page(db, "imports", IMPORT_COLUMNS, "created_at", page, import_item)


@router.get("/imports/{import_id}")
def import_status(request: Request, import_id: str):
    with request.app.state.database.connect() as db:
        return import_item(find(db, "imports", IMPORT_COLUMNS, import_id))


@router.get("/sessions")
def sessions(request: Request, page: Annotated[SessionQuery, Query()]):
    with request.app.state.database.connect(write=True) as db:
        purge_expired(db, now_us())
        where, args = ("WHERE mode = ?", (page.mode,)) if page.mode else ("", ())
        return list_page(
            db,
            "sessions",
            SESSION_COLUMNS,
            "started_at",
            page,
            session_item,
            where,
            args,
        )


@router.delete("/sessions/{session_id}", status_code=204)
def delete_session(request: Request, session_id: str):
    with request.app.state.database.connect(write=True) as db:
        purge_expired(db, now_us())
        row = db.execute(
            "SELECT ended_at FROM sessions WHERE id = ?", (session_id,)
        ).fetchone()
        if row is not None and row["ended_at"] is not None:
            db.execute("DELETE FROM sessions WHERE id = ?", (session_id,))
    # Commit the expiry sweep even when this specific request is rejected.
    if row is None:
        raise ApiError(404, "NOT_FOUND", "The requested session is unavailable.")
    if row["ended_at"] is None:
        raise ApiError(409, "SESSION_ACTIVE", "End the session before deleting it.")
    return Response(status_code=204)


def replay_uses_dataset(db, dataset_id):
    return (
        db.execute(
            "SELECT 1 FROM sessions WHERE dataset_id = ? AND ended_at IS NULL LIMIT 1",
            (dataset_id,),
        ).fetchone()
        is not None
    )


@router.delete("/datasets/{dataset_id}", status_code=204)
def delete_dataset(request: Request, dataset_id: str):
    with request.app.state.database.connect(write=True) as db:
        find(db, "datasets", "id", dataset_id)
        if replay_uses_dataset(db, dataset_id):
            raise ApiError(
                409, "DATASET_IN_USE", "End the replay before deleting its dataset."
            )
        db.execute("DELETE FROM datasets WHERE id = ?", (dataset_id,))
    return Response(status_code=204)
