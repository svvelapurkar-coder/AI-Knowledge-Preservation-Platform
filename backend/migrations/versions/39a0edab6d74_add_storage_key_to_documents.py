"""add storage key to documents

Revision ID: 39a0edab6d74
Revises: 34a846a39373
Create Date: 2026-10-11 00:17:01.705539

"""

from alembic import op
import sqlalchemy as sa

from typing import Sequence, Union

# revision identifiers, used by Alembic.
revision: str = '39a0edab6d74'
down_revision: Union[str, Sequence[str], None] = '34a846a39373'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        "documents",
        sa.Column("storage_key", sa.String(length=255), nullable=True),
    )
    op.create_unique_constraint(
        "uq_documents_storage_key",
        "documents",
        ["storage_key"],
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_constraint(
        "uq_documents_storage_key",
        "documents",
        type_="unique",
    )
    op.drop_column("documents", "storage_key")
