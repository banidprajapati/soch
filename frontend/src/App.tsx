import { useEffect, useRef, useState } from 'react'
import './App.css'

interface Journal {
  id: number
  text: string
  created_at: string
  updated_at?: string
}

type MaybeEntry = Journal | { id: null; text: string; created_at: null; updated_at?: null }

declare global {
  interface Window {
    api: {
      listJournals: () => Promise<Journal[]>
      getByDate: (date: string) => Promise<MaybeEntry>
      saveJournal: (text: string, date: string) => Promise<Journal>
      deleteJournal: (id: number) => Promise<{ deleted: boolean }>
      minimize?: () => void
      close?: () => void
    }
  }
}

function App() {
  const [journals, setJournals] = useState<Journal[]>([])
  const [text, setText] = useState('')
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(getMonday(new Date()))
  const [isDirty, setIsDirty] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  const api = window.api
  if (!api) {
    return (
      <div className="app">
        <div className="content">
          <p>API bridge not available. Restart the app.</p>
        </div>
      </div>
    )
  }

  function getMonday(date: Date): Date {
    const d = new Date(date)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    return new Date(d.setDate(diff))
  }

  function getWeekDates(startDate: Date): Date[] {
    const dates: Date[] = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(startDate)
      d.setDate(d.getDate() + i)
      dates.push(d)
    }
    return dates
  }

  const weekDates = getWeekDates(currentWeekStart)
  const weekNumber = Math.ceil((selectedDate.getTime() - new Date(selectedDate.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000))

  const getDateString = (date: Date) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }

  const selectedDateStr = getDateString(selectedDate)

  useEffect(() => {
    loadJournals()
  }, [])

  useEffect(() => {
    loadEntryForDay(selectedDateStr)
  }, [selectedDateStr])

  useEffect(() => {
    if (!isDirty) return
    if (saveTimeout.current) clearTimeout(saveTimeout.current)

    setIsSaved(false)
    const timeout = setTimeout(() => {
      if (text.trim()) {
        autoSave()
      }
    }, 600)

    saveTimeout.current = timeout
    return () => clearTimeout(timeout)
  }, [text, isDirty])

  const loadJournals = async () => {
    try {
      const entries = await api.listJournals()
      setJournals(entries)
    } catch (err) {
      console.error('Failed to load journals', err)
    }
  }

  const isJournal = (entry: MaybeEntry): entry is Journal => entry.id !== null

  const loadEntryForDay = async (dateStr: string) => {
    try {
      const entry = await api.getByDate(dateStr)
      if (isJournal(entry)) {
        setText(entry.text)
      } else {
        setText('')
      }
      setIsDirty(false)
      setIsSaved(true)
    } catch (err) {
      console.error('Failed to load entry', err)
      setText('')
      setIsDirty(false)
    }
  }

  const autoSave = async () => {
    try {
      await api.saveJournal(text, selectedDateStr)
      setIsSaved(true)
      setIsDirty(false)
      loadJournals()
    } catch (error) {
      console.error('Failed to save:', error)
    }
  }

  const handleTextChange = (value: string) => {
    setText(value)
    setIsDirty(true)
  }

  const handleDayClick = (date: Date) => {
    setSelectedDate(new Date(date))
  }

  const handlePrevWeek = () => {
    const newStart = new Date(currentWeekStart)
    newStart.setDate(newStart.getDate() - 7)
    setCurrentWeekStart(newStart)
    setSelectedDate(new Date(newStart))
  }

  const handleNextWeek = () => {
    const newStart = new Date(currentWeekStart)
    newStart.setDate(newStart.getDate() + 7)
    setCurrentWeekStart(newStart)
    setSelectedDate(new Date(newStart))
  }

  const hasNote = (date: Date) => {
    const dateStr = getDateString(date)
    return journals.some((j) => j.created_at.startsWith(dateStr))
  }

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const handleMinimize = () => {
    window.api?.minimize?.()
  }

  const handleClose = () => {
    window.api?.close?.()
  }

  return (
    <div className="app">
      <div className="title-bar">
        <div className="title-content">Soch</div>
        <div className="window-controls">
          <button className="control-btn minimize-btn" onClick={handleMinimize} title="Minimize">−</button>
          <button className="control-btn close-btn" onClick={handleClose} title="Close">✕</button>
        </div>
      </div>
      <div className="header">
        <div className="week-nav">
          <button onClick={handlePrevWeek} className="nav-btn">
            ‹
          </button>
          <h3 className="week-title">
            Week {weekNumber}
          </h3>
          <button onClick={handleNextWeek} className="nav-btn">
            ›
          </button>
        </div>

        <div className="days-container">
          <div className="days-grid">
            {weekDates.map((date, idx) => (
              <button
                key={idx}
                className={`day-btn ${selectedDate.toDateString() === date.toDateString() ? 'active' : ''} ${
                  hasNote(date) ? 'has-note' : ''
                }`}
                onClick={() => handleDayClick(date)}
              >
                <span className="day-name">{dayNames[idx]}</span>
                <span className="day-num">{date.getDate()}</span>
                {hasNote(date) && <span className="dot">•</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="content">
        <div className="editor-header">
          <h2 className="date-display">
            {selectedDate.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            })}
          </h2>
          {isSaved && isDirty === false && (
            <span className="save-indicator">✓ Saved</span>
          )}
        </div>

        <textarea
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Write your note in markdown..."
          className="editor"
          spellCheck="true"
        />
      </div>
    </div>
  )
}

export default App
