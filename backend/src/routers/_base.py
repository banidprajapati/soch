from fastapi import APIRouter
from src.routers.journal_router import router as JournalRouter

# Create a combined router for all routes
router = APIRouter()
router.include_router(JournalRouter, prefix="/journals", tags=["journal"])

__all__ = ["router"]
