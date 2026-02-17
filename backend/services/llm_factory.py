from abc import ABC, abstractmethod
import os
import logging
from typing import Optional

logger = logging.getLogger(__name__)

class LLMProvider(ABC):
    @abstractmethod
    def generate(self, prompt: str) -> str:
        pass

class GeminiProvider(LLMProvider):
    def __init__(self, model_name: str = "gemini-2.5-flash"):
        from google import genai
        self.api_key = os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY not found in environment")
        self.model_name = model_name
        self.client = genai.Client(api_key=self.api_key)

    def generate(self, prompt: str) -> str:
        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt
            )
            return response.text
        except Exception as e:
            logger.error(f"Gemini generation error: {e}")
            raise

class OpenAIProvider(LLMProvider):
    def __init__(self, model_name: str = "gpt-4"):
        from openai import OpenAI
        self.api_key = os.getenv("OPENAI_API_KEY")
        if not self.api_key:
            raise ValueError("OPENAI_API_KEY not found in environment")
        self.model_name = model_name
        self.client = OpenAI(api_key=self.api_key)

    def generate(self, prompt: str) -> str:
        try:
            response = self.client.chat.completions.create(
                model=self.model_name,
                messages=[{"role": "user", "content": prompt}]
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"OpenAI generation error: {e}")
            raise

class LLMFactory:
    @staticmethod
    def get_provider(provider_type: str = "gemini", **kwargs) -> LLMProvider:
        if provider_type.lower() == "gemini":
            return GeminiProvider(**kwargs)
        elif provider_type.lower() == "openai":
            return OpenAIProvider(**kwargs)
        else:
            raise ValueError(f"Unknown provider type: {provider_type}")
