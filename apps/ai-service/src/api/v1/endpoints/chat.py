"""Chat endpoint — conversational AI for engineering managers."""

import logging
from fastapi import APIRouter, HTTPException
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage

from src.core.llm_factory import llm_factory
from src.core.config import settings
from src.models.models import ChatRequest, ChatResponse

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["Chat"])

SYSTEM_PROMPT = """You are Meliora AI, an intelligent engineering management assistant.
You help CTOs, Engineering Managers, and Tech Leads understand their team's performance,
code quality, and developer productivity.

When answering questions:
- Be data-driven: reference specific metrics, scores, and trends when context is provided.
- Be constructive: frame weaknesses as opportunities for growth.
- Be actionable: give concrete suggestions, not vague advice.
- When recommending developers for projects, match their skills and strengths to project requirements.

If context data about developers or PR analyses is provided, use it to ground your answers.
If no data is available, say so clearly and suggest how to gather it."""


@router.post("", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Send a message to the AI assistant with optional RAG context."""
    try:
        llm = llm_factory.create(
            provider=request.provider,
            model=request.model,
            temperature=request.temperature,
        )

        # Build message list
        messages = []

        # System prompt with optional RAG context
        system_content = SYSTEM_PROMPT
        if request.context:
            system_content += f"\n\n--- Developer / Team Data ---\n{request.context}"
        messages.append(SystemMessage(content=system_content))

        # Conversation history
        for msg in request.conversation_history:
            if msg.role == "user":
                messages.append(HumanMessage(content=msg.content))
            elif msg.role == "assistant":
                messages.append(AIMessage(content=msg.content))

        # Current user message
        messages.append(HumanMessage(content=request.message))

        # Invoke LLM
        response = await llm.ainvoke(messages)

        return ChatResponse(
            response=response.content,
            model=request.model or settings.LLM_MODEL,
            provider=request.provider or settings.LLM_PROVIDER,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Chat endpoint error")
        raise HTTPException(status_code=500, detail=f"LLM service error: {str(e)}")
