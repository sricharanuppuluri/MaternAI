# MaternAI 🌸

MaternAI is an AI-powered maternal healthcare platform connecting ASHA (Accredited Social Health Activist) workers and pregnant women with intelligent risk triage, ANC tracking, voice-assisted care, and emergency response.

---

## 🚀 Architecture & Tech Stack

- **Backend**: FastAPI (Python), SQLAlchemy, SQLite, Pydantic, Uvicorn
- **Frontend**: React, Vite, Lucide Icons, Modern responsive UI
- **Features**:
  - 🤰 Mother Profile & Trimester ANC Tracking
  - 🩺 ASHA Worker High-Risk Triage Dashboard
  - 🏥 eSanjeevani National Maternal Teleconsultation (MoHFW) — Direct Video & Audio OPD with Specialist Gynecologists & Digital Prescriptions
  - 🚨 Emergency SOS & Alert Notification System
  - 💬 Multilingual AI Maternal Care Companion
  - 👣 Kick Counter & Daily Symptom Logging

---

## 🛠️ Getting Started

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
# source venv/bin/activate

pip install -r requirements.txt
python seed_data.py   # Seed initial mock data
uvicorn app.main:app --reload --port 8000
```

The API docs will be available at `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at `http://localhost:5173`.
