"""Run a single local worker with python -m app from backend/."""

import asyncio
import logging
import os
import re
import sqlite3
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.datastructures import Headers
from starlette.exceptions import HTTPException

from .errors import ApiError, error
from .models import DEFAULT_DB, Database, now_us
from .routes.workspace import router
from .services.lifecycle import purge_expired, recover

ORIGINS = [
    f"http://{host}:{port}"
    for host in ("localhost", "127.0.0.1")
    for port in (5173, 4173, 8000)
]
LOCAL_HOST = re.compile(r"(?:127\.0\.0\.1|localhost)(?::[0-9]{1,5})?", re.IGNORECASE)
SWEEP_SECONDS = 60


class LocalWorkspaceOnly:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] in ("http", "websocket"):
            headers = Headers(scope=scope)
            hosts, origins = headers.getlist("host"), headers.getlist("origin")
            trusted_host = len(hosts) == 1 and LOCAL_HOST.fullmatch(hosts[0])
            trusted_origin = len(origins) == 1 and origins[0] in ORIGINS
            local_client = not origins and headers.get("sec-fetch-site") != "cross-site"
            if not trusted_host or not (trusted_origin or local_client):
                if scope["type"] == "websocket":
                    await send({"type": "websocket.close", "code": 1008})
                else:
                    await error(
                        403, "LOCAL_ONLY", "A trusted local client is required."
                    )(scope, receive, send)
                return
        await self.app(scope, receive, send)


def create_app(path: Path | None = None):
    database = Database(path or Path(os.environ.get("NETFLOW_DATABASE", DEFAULT_DB)))

    def sweep():
        with database.connect(write=True) as db:
            purge_expired(db, now_us())

    async def maintain(stop):
        while not stop.is_set():
            try:
                await asyncio.wait_for(stop.wait(), timeout=SWEEP_SECONDS)
            except TimeoutError:
                try:
                    await asyncio.to_thread(sweep)
                except sqlite3.Error:
                    logging.getLogger(__name__).warning("Retention cleanup will retry.")

    @asynccontextmanager
    async def lifespan(app):
        database.migrate()
        with database.connect(write=True) as db:
            recover(db, now_us())
        stop = asyncio.Event()
        task = asyncio.create_task(maintain(stop))
        try:
            yield
        finally:
            stop.set()
            await task

    app = FastAPI(
        title="NETFLOW local API", lifespan=lifespan, docs_url=None, redoc_url=None
    )
    app.state.database = database
    app.add_middleware(
        CORSMiddleware,
        allow_origins=ORIGINS,
        allow_methods=["GET", "PATCH", "POST", "DELETE"],
        allow_headers=["Content-Type"],
    )
    app.add_middleware(LocalWorkspaceOnly)
    app.include_router(router)

    @app.exception_handler(ApiError)
    async def application_error(request, exc):
        return error(exc.status, exc.code, exc.message)

    @app.exception_handler(RequestValidationError)
    async def invalid(request, exc):
        if any(item["type"] == "json_invalid" for item in exc.errors()):
            return error(400, "INVALID_JSON", "Send a valid JSON body.")
        return error(422, "INVALID_INPUT", "Check the supplied fields and values.")

    @app.exception_handler(HTTPException)
    async def http_error(request, exc):
        if exc.status_code == 404:
            return error(404, "NOT_FOUND", "The requested resource is unavailable.")
        return error(exc.status_code, "HTTP_ERROR", "The request cannot be processed.")

    @app.exception_handler(sqlite3.Error)
    async def storage_error(request, exc):
        return error(503, "STORAGE_UNAVAILABLE", "Local storage is unavailable.")

    @app.exception_handler(Exception)
    async def internal_error(request, exc):
        return error(500, "INTERNAL_ERROR", "The operation could not be completed.")

    return app


app = create_app()
