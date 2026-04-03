"""Meliora AI Service — FastAPI application."""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.api.v1.router import v1_router
from src.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(
        f"AI Service starting — provider={settings.LLM_PROVIDER}, model={settings.LLM_MODEL}"
    )
    yield
    logger.info("AI Service shutting down...")


app = FastAPI(
    title="Meliora AI Service",
    description="LLM-powered engineering intelligence API",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS — allow web-ui and other services
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routes
app.include_router(v1_router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": settings.SERVICE_NAME}


@app.get("/")
async def root():
    return {"message": "Meliora AI Service running", "version": "0.1.0"}