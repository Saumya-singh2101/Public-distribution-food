"""FastAPI application entrypoint.

Stage 1 (this session): app, CORS, /health. Routers are stubs and are not
registered yet — they get wired here as each feature lands.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models  # noqa: F401  (import registers tables on Base.metadata)
from .db import Base, engine

app = FastAPI(
    title="LEAKPROOF",
    description="Diversion detection for India's Public Distribution System.",
    version="0.1.0",
)

# Vite dev server only. No wildcard: the demo runs on one known origin.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Safe on an already-seeded file: create_all only creates what is missing.
Base.metadata.create_all(bind=engine)


@app.get("/health")
def health():
    """Liveness probe. Returns ok as soon as the app is importable."""
    return {"status": "ok", "service": "leakproof", "version": app.version}


# TODO Stage 2+: register routers as their features land.
#   from .routers import cases, audit, rulebook
#   app.include_router(cases.router,    prefix="/api")
#   app.include_router(rulebook.router, prefix="/api")
#   app.include_router(audit.router,    prefix="/api")
