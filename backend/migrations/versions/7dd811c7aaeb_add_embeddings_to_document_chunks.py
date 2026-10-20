
"""add embeddings to document chunks

Revision ID: 7dd811c7aaeb
Revises: 554cc886e24b
"""
import sqlalchemy as sa
from typing import Sequence, Union

from alembic import op
from pgvector.sqlalchemy import Vector


# Revision identifiers, used by Alembic.
revision: str = "7dd811c7aaeb"
down_revision: Union[str, Sequence[str], None] = "554cc886e24b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add a nullable embedding column to existing document chunks."""
    op.add_column(
        "document_chunks",
        sa.Column("embedding", Vector(384), nullable=True),
    )


def downgrade() -> None:
    """Remove only the embedding column."""
    op.drop_column("document_chunks", "embedding")
