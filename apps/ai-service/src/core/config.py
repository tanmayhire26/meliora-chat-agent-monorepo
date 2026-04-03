"""Application configuration via pydantic-settings."""

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """AI Service configuration — reads from env vars / .env file."""

    # LLM Provider
    LLM_PROVIDER: str = "ollama"
    LLM_MODEL: str = "qwen2.5:7b"

    # Ollama
    OLLAMA_BASE_URL: str = "http://localhost:11434"

    # OpenAI (optional)
    OPENAI_API_KEY: Optional[str] = None

    # MongoDB
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB: str = "meliora_ai"

    # Service
    SERVICE_NAME: str = "ai-service"
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


settings = Settings()
