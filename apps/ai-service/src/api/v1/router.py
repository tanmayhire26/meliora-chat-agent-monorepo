"""V1 API router — aggregates all endpoint routers."""

from fastapi import APIRouter
from src.api.v1.endpoints import chat, analysis, llm

v1_router = APIRouter(prefix="/api/v1")

v1_router.include_router(chat.router)
v1_router.include_router(analysis.router)
v1_router.include_router(llm.router)
