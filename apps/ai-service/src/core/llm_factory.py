"""Factory pattern for creating LangChain LLM instances."""

from typing import Dict, Callable, Optional
from langchain_core.language_models.chat_models import BaseChatModel
from src.core.config import settings


class LLMFactory:
    """
    Factory that produces LangChain ChatModel instances.

    Usage:
        factory = LLMFactory()
        llm = factory.create()           # uses default provider from config
        llm = factory.create("openai")   # explicit provider
    """

    _registry: Dict[str, Callable[..., BaseChatModel]] = {}

    def __init__(self) -> None:
        # Register built-in providers
        self.register("ollama", self._create_ollama)
        self.register("openai", self._create_openai)

    def register(
        self, name: str, constructor: Callable[..., BaseChatModel]
    ) -> None:
        """Register a new LLM provider."""
        self._registry[name] = constructor

    def create(
        self,
        provider: Optional[str] = None,
        model: Optional[str] = None,
        temperature: float = 0.7,
        **kwargs,
    ) -> BaseChatModel:
        """Create an LLM instance using the specified or default provider."""
        provider = provider or settings.LLM_PROVIDER
        model = model or settings.LLM_MODEL

        if provider not in self._registry:
            available = ", ".join(self._registry.keys())
            raise ValueError(
                f"Unknown LLM provider '{provider}'. Available: {available}"
            )

        return self._registry[provider](
            model=model, temperature=temperature, **kwargs
        )

    # ── Built-in constructors ──────────────────────────────────────────

    @staticmethod
    def _create_ollama(
        model: str, temperature: float, **kwargs
    ) -> BaseChatModel:
        from langchain_ollama import ChatOllama

        return ChatOllama(
            model=model,
            base_url=settings.OLLAMA_BASE_URL,
            temperature=temperature,
            **kwargs,
        )

    @staticmethod
    def _create_openai(
        model: str, temperature: float, **kwargs
    ) -> BaseChatModel:
        from langchain_openai import ChatOpenAI

        return ChatOpenAI(
            model=model,
            api_key=settings.OPENAI_API_KEY,
            temperature=temperature,
            **kwargs,
        )


# Singleton instance
llm_factory = LLMFactory()
