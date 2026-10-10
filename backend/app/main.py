from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
import logging

from app.core.database import check_database_connection
from fastapi import FastAPI

app = FastAPI(
    title="AI Knowledge Governance & Preservation Platform",
    version="0.1.0",
)

logger = logging.getLogger(__name__)

@app.get("/")
def root():
    return {
        "message": "AI Knowledge Preservation Platform API is running"
    }


@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/db-health")
def database_health():
    try:
        check_database_connection()
        return {
            "status": "ok",
            "database": "connected",
        }
    except SQLAlchemyError:
        logger.exception("Database connection failed")
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        )