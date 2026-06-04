from typing import Optional
from pydantic import BaseModel


class ExtractPayload(BaseModel):
    notes: str
    source: str = "manual"
    transcript: Optional[str] = None
    description: Optional[str] = None


class QueryPayload(BaseModel):
    question: str
