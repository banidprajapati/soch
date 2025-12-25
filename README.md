# Soch — Local-First AI Journal

**Soch** is a local-first journaling application that analyzes your writing to understand **mood, emotional trends, and behavioral patterns** — entirely **offline**.

No cloud. No accounts. No data leakage.
Your thoughts stay on your machine.

---

## Why Soch Exists

Most AI journaling apps:

* Upload personal data to servers
* Depend on black-box LLM APIs
* Offer zero transparency or control

**Soch is different.**

* Runs fully on your laptop
* Trains and uses **real machine learning models**
* Keeps all data local
* Prioritizes explainability over hype

This is **AI you own**, not AI you rent.

---

## Core Features (v1)

* ✍️ Daily journal entries (local storage)
* 🧠 Mood detection from text
* 📊 Mood trends over time
* 🔍 Writing pattern analysis
* 🔒 Offline-first by design
* 🚫 No internet dependency

---

## System Architecture

```
Electron (Desktop UI)
        ↓
 FastAPI (Local Backend)
        ↓
 ML Inference Engine
        ↓
 SQLite (Local DB)
```

---

## Tech Stack

### Frontend

* Electron
* React (renderer process)

### Backend

* Python
* FastAPI
* SQLite

### Machine Learning

* scikit-learn
* TF-IDF vectorization
* Classical NLP models (LogReg, NB, SVM)

### Packaging

* PyInstaller (Python)
* electron-builder (.exe)

---

## Machine Learning Philosophy

Soch does **not** rely on pretrained LLM APIs.

### Initial ML Pipeline

* Text preprocessing
* TF-IDF feature extraction
* Supervised classification
* Locally trained models

### Labels

* User-selected mood (optional)
* Incremental dataset growth
* Continuous retraining support

This is **actual ML**, not prompt engineering.

---

## Project Structure

```
soch/
├── app/                # Electron application
│   ├── main.js
│   ├── preload.js
│   └── renderer/
├── backend/            # FastAPI backend
│   ├── main.py
│   ├── api/
│   ├── storage/
│   └── services/
├── ml/
│   ├── training/
│   └── inference/
├── build/              # Packaged binaries
└── README.md
```

---

## Local Development

### Requirements

* Node.js ≥ 18
* Python ≥ 3.10
* npm / pnpm
* pip

### Backend

```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend

```bash
cd app
npm install
npm run electron:dev
```

---

## Desktop Build (.exe)

* Single executable
* Backend auto-starts
* Fully offline
* No setup required

**Expected size:**
~200–300 MB (standard for Electron apps)

---

## Roadmap

### v1

* Journaling
* Mood classification
* Trend visualization

### v2

* Model explainability
* Confidence scoring
* Weekly summaries

### v3

* Optional deep learning models
* Model comparison dashboard
* Plugin architecture

---

## Why This Can Be a Startup

* Privacy-first positioning
* Offline AI is rare
* Strong personal data moat
* Expandable to therapy, reflection, wellness

---

## License

MIT
