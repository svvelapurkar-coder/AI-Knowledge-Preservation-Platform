# test_db.py

from sqlalchemy import create_engine
from sqlalchemy import text

DATABASE_URL = (
    "postgresql://knowledge_admin:"
    "StrongPassword123@localhost:5432/"
    "knowledge_platform"
)

engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    result = conn.execute(text("SELECT version()"))

    for row in result:
        print(row)