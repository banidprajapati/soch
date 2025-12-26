from datetime import datetime

from fastapi import APIRouter, Request
from pydantic import BaseModel
from src.db.db import JournalEntry
from src.repositories.journal_repo import Journal

router = APIRouter()


class JournalCreate(BaseModel):
    text: str
    date: str | None = None


@router.get("")
def list_journals(request: Request):
    session = request.app.state.db
    entries = session.query(JournalEntry).order_by(JournalEntry.created_at.desc()).all()
    return [
        {
            "id": e.id,
            "text": e.text,
            "created_at": e.created_at.isoformat(),
            "updated_at": e.updated_at.isoformat() if e.updated_at else None,
        }
        for e in entries
    ]


@router.get("/date/{date_str}")
def get_journal_by_date(date_str: str, request: Request):
    """Get journal entry for a specific date (YYYY-MM-DD)"""
    session = request.app.state.db
    try:
        target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        entries = session.query(JournalEntry).all()
        for entry in entries:
            if entry.created_at.date() == target_date:
                return {
                    "id": entry.id,
                    "text": entry.text,
                    "created_at": entry.created_at.isoformat(),
                    "updated_at": entry.updated_at.isoformat()
                    if entry.updated_at
                    else None,
                }
        return {"id": None, "text": "", "created_at": None}
    except ValueError:
        return {"error": "Invalid date format. Use YYYY-MM-DD"}


@router.post("/save")
def save_journal(journal_data: JournalCreate, request: Request):
    """Save or update journal entry for a date"""
    session = request.app.state.db
    text = journal_data.text
    date_str = journal_data.date

    try:
        if date_str:
            target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        else:
            target_date = datetime.now().date()

        # Find existing entry for this date
        entries = session.query(JournalEntry).all()
        existing = None
        for entry in entries:
            if entry.created_at.date() == target_date:
                existing = entry
                break

        if existing:
            # Update existing entry
            existing.text = text
            session.commit()
            session.refresh(existing)
            return {
                "id": existing.id,
                "text": existing.text,
                "created_at": existing.created_at.isoformat(),
                "updated_at": existing.updated_at.isoformat()
                if existing.updated_at
                else None,
            }
        else:
            # Create new entry
            journal = Journal(text)
            entry = journal.create_journal()
            return {
                "id": entry.id,
                "text": entry.text,
                "created_at": entry.created_at.isoformat(),
            }
    except ValueError:
        return {"error": "Invalid date format. Use YYYY-MM-DD"}


@router.get("/{entry_id}")
def get_journal(entry_id: int, request: Request):
    entry = Journal.get_journal_by_id(entry_id)
    if not entry:
        return {"error": "Not found"}
    return {
        "id": entry.id,
        "text": entry.text,
        "created_at": entry.created_at.isoformat(),
    }


@router.delete("/{entry_id}")
def delete_journal(entry_id: int):
    success = Journal.delete_journal(entry_id)
    return {"deleted": success}
