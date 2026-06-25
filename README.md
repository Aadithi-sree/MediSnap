# MediSnap

Snap a prescription, track with precision.

MediSnap is a full-stack healthcare management application that lets users upload prescription photos, extract medication data using AI (Gemini), manage medications with check-off tracking, monitor health metrics, check drug interactions, set reminders, and manage family health profiles.

## Tech Stack

### Frontend
- **React 19** + **TypeScript** — UI framework with type safety
- **Vite 6** — Build tool, HMR, code splitting
- **Material UI 7** — Component library with dark mode support
- **Zustand** — Lightweight state management
- **React Router 7** — Client-side routing with lazy loading
- **Framer Motion** — Animations
- **PWA** — Installable offline support via `vite-plugin-pwa`

### Backend
- **Python 3.12** + **Flask 3** — REST API
- **PostgreSQL** via **Neon** (serverless Postgres) + **SQLAlchemy** ORM
- **JWT Authentication** with bcrypt password hashing
- **Google Gemini 2.5 Flash** — AI-powered image analysis, structured data extraction, and drug interaction checking
- **WeasyPrint / fpdf2** — PDF prescription export

## Features

| Feature | Description |
|---|---|
| **Auth** | Email/password signup & login with JWT |
| **Prescription Upload** | Upload prescription images, extract medication data via Gemini |
| **Prescription History** | View, search, and manage all uploaded prescriptions |
| **Medication Check-off** | Track daily medication adherence (Morning/Afternoon/Evening slots) |
| **Adherence Stats** | View adherence rate (taken vs missed) over time |
| **Health Metrics** | Log blood pressure, blood sugar, heart rate, weight, temperature, oxygen |
| **Family Profiles** | Add family members and manage their health info |
| **Drug Interactions** | AI-powered check between active medications (mild/moderate/severe) |
| **PDF Export** | Download prescription summary as PDF |
| **Calendar Reminders** | Set medication reminders with dosage-based time slots |
| **Dark Mode** | Full dark/light theme toggle |
| **PWA** | Installable, works offline |
| **Code Splitting** | Lazy-loaded routes for fast initial load |
| **Skeleton Loaders** | Loading states while data fetches |
| **Responsive UI** | Works on mobile, tablet, desktop |

## Getting Started

### Prerequisites
- Node.js 22+
- Python 3.12+
- PostgreSQL (or a [Neon](https://neon.tech) serverless Postgres connection string)
- Gemini API key

### 1. Clone & Install

```bash
git clone <repo-url> && cd medisnap

# Frontend
npm install

# Backend
cd backend
pip install -r requirements.txt
cd ..
```

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```env
DATABASE_URL=postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/medisnap?sslmode=require
JWT_SECRET=your-jwt-secret-here
GEMINI_API_KEY=your-gemini-api-key
VITE_API_URL=http://127.0.0.1:5002/api
```

### 3. Database Setup

```bash
cd backend
python -c "
from app import app, db
with app.app_context():
    db.create_all()
"
```

### 4. Run Development

```bash
# Terminal 1: Backend (port 5002)
cd backend
python app.py

# Terminal 2: Frontend (port 5173)
npm run dev
```

Open http://localhost:5173

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/google` | Google OAuth |
| GET | `/api/auth/me` | Get current user |

### Profile
| Method | Endpoint | Description |
|---|---|---|
| PUT | `/api/profile` | Update profile |

### Prescriptions
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload` | Upload & process prescription |
| GET | `/api/uploads` | List uploads |
| GET | `/api/uploads/<id>` | Get upload details |
| GET | `/api/prescriptions` | List prescriptions |
| GET | `/api/prescriptions/<id>` | Get prescription details |
| DELETE | `/api/prescriptions/<id>` | Delete prescription |
| PUT | `/api/prescriptions/<id>/reminders` | Update reminder times |
| GET | `/api/export/<id>/pdf` | Download PDF |

### Medications
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/medications` | List medications |
| POST | `/api/medications/<id>/log` | Log medication taken/missed |
| GET | `/api/medications/logs` | Get medication logs |
| GET | `/api/medications/adherence` | Get adherence stats |
| GET | `/api/search/medications?q=` | Search medications |

### Health & Family
| Method | Endpoint | Description |
|---|---|---|
| GET/POST | `/api/health-metrics` | List/create health metrics |
| DELETE | `/api/health-metrics/<id>` | Delete metric |
| GET/POST | `/api/family` | List/add family members |
| DELETE | `/api/family/<id>` | Delete family member |

### Interactions
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/interactions/check` | Check drug interactions |

### Stats
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stats` | User stats |

## Project Structure

```
medisnap/
├── backend/
│   ├── app.py                  # Flask API (all endpoints)
│   ├── models.py               # SQLAlchemy models (8 tables)
│   ├── auth_utils.py           # JWT + bcrypt auth
│   ├── ocr_extraction.py       # Gemini image analysis pipeline
│   ├── interactions.py         # Drug interaction checker
│   ├── config.py               # Environment configuration
│   ├── requirements.txt        # Python dependencies
│   └── uploads/                # Uploaded images
├── src/
│   ├── api/client.ts           # API client with JWT
│   ├── types/index.ts          # TypeScript type definitions
│   ├── store/                  # Zustand stores
│   │   ├── authStore.ts
│   │   ├── uploadStore.ts
│   │   ├── medicationStore.ts
│   │   ├── healthStore.ts
│   │   └── themeStore.ts
│   └── components/             # React components
│       ├── App.tsx
│       ├── Navbar.tsx
│       ├── Home.tsx
│       ├── Login.tsx
│       ├── Signup.tsx
│       ├── UploadPage.tsx
│       ├── Details.tsx
│       ├── ProfilePage.tsx
│       ├── ProtectedRoute.tsx
│       ├── CalendarIntegration.tsx
│       ├── MedicationCheckoff.tsx
│       ├── InteractionsChecker.tsx
│       ├── HealthMetrics.tsx
│       └── FamilyMembers.tsx
├── index.html                  # PWA-enabled entry
└── package.json
```

## Scripts

```bash
npm run dev          # Start frontend dev server
npm run build        # Production build
npm run typecheck    # TypeScript checks
npm run lint         # Lint with Biome
npm run format       # Format with Biome
```

## Deployment

```bash
# Backend
cd backend && gunicorn --bind 0.0.0.0:5000 --workers 4 app:app

# Frontend
npm run build
# Serve dist/ with nginx or similar
```

## Security
- JWT tokens expire after configurable hours (default 72)
- Passwords hashed with bcrypt
- All API endpoints (except auth) require Bearer token
- Environment variables for all secrets
