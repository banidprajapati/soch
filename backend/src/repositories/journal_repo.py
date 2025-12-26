from src.db.db import JournalEntry, SessionLocal


class Journal:
    def __init__(self, text):
        self.text = text

    def create_journal(self):
        """Save a journal entry"""
        session = SessionLocal()
        entry = JournalEntry(text=self.text)
        session.add(entry)
        session.commit()
        session.refresh(entry)
        session.close()
        print(f"Journal entry created with ID: {entry.id}")
        return entry

    @staticmethod
    def get_all_journals():
        session = SessionLocal()
        entries = (
            session.query(JournalEntry).order_by(JournalEntry.created_at.desc()).all()
        )
        session.close()
        return entries

    @staticmethod
    def get_journal_by_id(entry_id):
        session = SessionLocal()
        entry = session.query(JournalEntry).filter(JournalEntry.id == entry_id).first()
        session.close()
        return entry

    @staticmethod
    def delete_journal(entry_id):
        session = SessionLocal()
        entry = session.query(JournalEntry).filter(JournalEntry.id == entry_id).first()
        if entry:
            session.delete(entry)
            session.commit()
            print(f"Journal entry {entry_id} deleted.")
        session.close()
