
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class DocumentCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    original_filename: str = Field(min_length=1, max_length=255)
    content_type: str | None = Field(default=None, max_length=100)
    description: str | None = None


class DocumentResponse(BaseModel):
    id: UUID
    title: str
    original_filename: str
    content_type: str | None
    description: str | None
    status: str
    extraction_status: str | None = None
    extraction_error: str | None = None
    extracted_at: datetime | None = None
    extracted_text: str | None = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
