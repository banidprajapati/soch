from contextlib import asynccontextmanager

from fastapi import FastAPI
from src.db.db import SessionLocal
from src.routers._base import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create one session for app lifetime (demo; prefer per-request sessions in production)
    session = SessionLocal()
    app.state.db = session
    try:
        yield
    finally:
        session.close()


app = FastAPI(
    title="soch",
    description="Offline Journal App with Mood Tracking",
    version="1.0.0",
    lifespan=lifespan,
)


app.include_router(router)
