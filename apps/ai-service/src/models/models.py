"""Pydantic schemas for AI Service API requests and responses."""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ── Chat ───────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str = Field(..., description="Message role: 'user', 'assistant', or 'system'")
    content: str = Field(..., description="Message content")


class ChatRequest(BaseModel):
    message: str = Field(..., description="The user's message")
    conversation_history: List[ChatMessage] = Field(
        default_factory=list,
        description="Previous messages for context",
    )
    context: Optional[str] = Field(
        None,
        description="Additional RAG context (developer data, PR scores, etc.)",
    )
    provider: Optional[str] = Field(None, description="LLM provider override")
    model: Optional[str] = Field(None, description="Model name override")
    temperature: float = Field(0.7, ge=0.0, le=2.0)


class ChatResponse(BaseModel):
    response: str
    model: str
    provider: str


# ── PR Analysis ────────────────────────────────────────────────────────

class PRFileChange(BaseModel):
    filename: str
    status: str = Field(..., description="added, modified, removed, renamed")
    additions: int = 0
    deletions: int = 0
    patch: Optional[str] = Field(None, description="Unified diff patch")


class PRAnalysisRequest(BaseModel):
    pr_number: int
    repo: str
    author: str
    title: str
    description: Optional[str] = None
    files: List[PRFileChange]
    diff: Optional[str] = Field(None, description="Full PR diff text")


class PRScores(BaseModel):
    code_quality: int = Field(..., ge=0, le=100)
    readability: int = Field(..., ge=0, le=100)
    maintainability: int = Field(..., ge=0, le=100)
    test_coverage_indication: int = Field(..., ge=0, le=100)
    security: int = Field(..., ge=0, le=100)
    performance: int = Field(..., ge=0, le=100)
    documentation: int = Field(..., ge=0, le=100)
    overall: int = Field(..., ge=0, le=100)


class PRAnalysisResponse(BaseModel):
    pr_number: int
    repo: str
    author: str
    title: str
    scores: PRScores
    summary: str = Field(..., description="Text summary of the PR analysis")
    strengths: List[str] = Field(default_factory=list)
    improvements: List[str] = Field(default_factory=list)
    analyzed_at: datetime = Field(default_factory=datetime.utcnow)
