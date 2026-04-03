"""LLM info and health endpoint."""

from fastapi import APIRouter, HTTPException
from src.core.llm_factory import llm_factory
from src.core.config import settings

router = APIRouter(prefix="/llm", tags=["LLM"])


@router.get("/providers")
async def list_providers():
    """List available LLM providers."""
    return {
        "default_provider": settings.LLM_PROVIDER,
        "default_model": settings.LLM_MODEL,
        "available_providers": list(llm_factory._registry.keys()),
    }


@router.post("/test")
async def test_llm(provider: str = None, model: str = None):
    """Quick test that the configured LLM is reachable."""
    try:
        llm = llm_factory.create(provider=provider, model=model)
        response = await llm.ainvoke("Say 'hello' in one word.")
        return {
            "status": "ok",
            "provider": provider or settings.LLM_PROVIDER,
            "model": model or settings.LLM_MODEL,
            "response": response.content,
        }
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"LLM not reachable: {str(e)}")
