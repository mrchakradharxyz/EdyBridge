 # FastAPI Python backend
│   ├── app/
│   │   ├── api/routes/  # All API endpoints
│   │   ├── core/        # Config, security, database
│   │   ├── models/      # SQLAlchemy DB models
│   │   ├── schemas/     # Pydantic request/response schemas
│   │   ├── services/    # Business logic + AI services
│   │   └── utils/       # Helpers
│   ├── requirements.txt
│   └── main.py
├── frontend/            # React + TypeScript frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Route-level pages
│   │   ├── hooks/       # Custom React hooks
│   │   ├── store/       # Zustand state management
│   │   └── utils/       # API client, helpers
│   ├── package.json
│   └── vite.config.ts
└── docs/               # API docs, architecture diagrams
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL 15+
- Google Gemini API key (free at aistudio.google.com)

### 1. Clone & Setup Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Add your API keys
python init_db.py               # Create tables
uvicorn main:app --reload       # Runs on http://localhost:8000
```

### 2. Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev                     # Runs on http://localhost:5173
```

### 3. API Docs
Visit http://localhost:8000/docs for interactive Swagger UI.

---

## Modules Status
- [x] Project scaffold & auth
- [x] Resume Analyzer (AI)
- [x] Career Recommendation Engine (AI)
- [x] Skill Gap Analysis
- [x] AI Learning Assistant
- [x] Job Recommendations
- [x] Interview Preparation
- [x] Coding Practice
- [x] Course Recommendations
- [x] Student Dashboard
- [x] Roadmap Generator (AI)
- [x] Higher Studies Guidance
- [x] Soft Skills Analyzer
- [x] Portfolio Builder
- [x] Placement Preparation Hub
- [x] Admin Panel
- [x] AI Career Twin (Advanced)
- [x] Placement Predictor (Advanced)
- [x] AI Resume Builder (Advanced)
- [x] Personal AI Mentor (Advanced)# Edu-Bright Path 🎓
## AI-Powered Personalized Career Guidance Platform

A full-stack final-year project with 15 core modules + 4 advanced AI features.

---

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Tailwind CSS + Vite |
| Backend | Python 3.11 + FastAPI |
| Database | PostgreSQL (main) + MongoDB (resumes/docs) |
| AI | Google Gemini API + LangChain + Sentence Transformers |
| Auth | JWT tokens |
| Storage | Local filesystem (dev) |

---

## Project Structure
```
edu-bright-path/
├── backend/            "# edubridge" 
