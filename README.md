# LabhGhar

**Your One-Stop Portal for Indian Government Schemes & Benefits**

LabhGhar is a bilingual (Hindi/English) mobile application that helps citizens discover, track, and apply for government schemes they are eligible for — based on their profile, category, age, income, state, and more.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Screens](#screens)
- [Backend API](#backend-api)
- [Database](#database)
- [Authentication](#authentication)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

| Detail | Value |
|--------|-------|
| **Platform** | Android, iOS, Web |
| **Languages** | Hindi, English |
| **Backend** | FastAPI (Python) |
| **Database** | Supabase (PostgreSQL) |
| **AI** | Google Gemini |
| **Deployment** | Render.com (API), EAS Build (Mobile) |
| **License** | MIT |

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    MOBILE APP (React Native + Expo)      │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  │
│  │ AuthCtx  │  │ ThemeCtx │  │ LangCtx  │  │ NotifCtx│ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └───┬────┘  │
│       └──────────────┴─────────────┴────────────┘       │
│                          │                               │
│                   ┌──────┴──────┐                        │
│                   │  API Client │                        │
│                   │  (client.js)│                        │
│                   └──────┬──────┘                        │
│                          │  HTTP/REST                    │
└──────────────────────────┼──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                  BACKEND (FastAPI + Python)               │
│                                                         │
│  ┌────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Auth  │  │  Routes  │  │ Scrapers │  │   Jobs   │  │
│  │ (JWT)  │  │  (16)    │  │  (7)     │  │  (2)     │  │
│  └───┬────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘  │
│      └────────────┴─────────────┴──────────────┘        │
│                          │                               │
│                   ┌──────┴──────┐                        │
│                   │  Supabase   │                        │
│                   │  Client     │                        │
│                   └──────┬──────┘                        │
└──────────────────────────┼──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│               DATABASE (Supabase / PostgreSQL)           │
│                                                         │
│  Tables: users, profiles, schemes, bookmarks,           │
│  notifications, applications, scholarships, certificates│
│  calendar_events, govt_updates, life_events, etc.       │
│                                                         │
│  RLS Policies enforced per table                        │
└─────────────────────────────────────────────────────────┘
```

### Data Flow

1. **User opens app** → AuthContext checks stored JWT token
2. **User browses schemes** → API Client sends request → FastAPI routes → Supabase query → Response
3. **AI Chat** → User query → FastAPI → Google Gemini API → Response
4. **Background Jobs** → Scrapers fetch government data → Update database (every 6 hours)
5. **Notifications** → Push tokens registered → Firebase/Expo push notifications

---

## Tech Stack

### Frontend (Mobile)

| Technology | Purpose |
|------------|---------|
| React Native 0.85 | Cross-platform UI framework |
| Expo SDK 56 | Development platform & tooling |
| React Navigation 7 | Screen navigation (Stack + Tabs) |
| Zustand 5 | State management |
| Expo SecureStore | Secure token storage |
| AsyncStorage | Local data persistence |
| react-native-maps | Map integration (Nearby Services) |
| Expo Notifications | Push notifications |
| Expo Local Auth | Biometric authentication |
| Expo Image Picker | Profile image selection |

### Backend

| Technology | Purpose |
|------------|---------|
| FastAPI | REST API framework |
| Supabase | PostgreSQL database + auth |
| python-jose | JWT token handling |
| passlib + bcrypt | Password hashing |
| Google Gemini AI | AI chat integration |
| BeautifulSoup4 + lxml | Web scraping |
| APScheduler | Background job scheduling |
| uvicorn | ASGI server |

---

## Project Structure

```
LabhGhar/
├── README.md
├── generate_pdf.py                  # PDF generation script
├── LabhGhar_Guide.pdf               # Project guide document
│
├── labhghar_app/                    # Main application
│   ├── App.js                       # Root component + navigation
│   ├── index.js                     # Entry point
│   ├── app.json                     # Expo configuration
│   ├── package.json                 # Dependencies
│   ├── eas.json                     # EAS Build config
│   ├── .env.local                   # Local API URL
│   ├── .env.production              # Production API URL
│   ├── LICENSE                      # MIT License
│   │
│   ├── assets/                      # App icons, images
│   │
│   ├── patches/                     # Patch files
│   │
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js            # HTTP client & API functions
│   │   │
│   │   ├── components/
│   │   │   ├── CustomAlert.js       # Custom alert component
│   │   │   └── InteractiveMap.js    # Map component
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.js       # Authentication state
│   │   │   ├── LanguageContext.js   # Language (Hindi/English)
│   │   │   ├── NotificationsContext.js  # Notifications state
│   │   │   └── ThemeContext.js      # Dark/Light theme
│   │   │
│   │   ├── data/
│   │   │   └── schemes.js           # Static scheme data
│   │   │
│   │   ├── i18n/
│   │   │   ├── en.js                # English strings
│   │   │   └── hi.js                # Hindi strings
│   │   │
│   │   ├── security/
│   │   │   ├── SecuritySetupScreen.js   # PIN setup
│   │   │   ├── SecurityVerifyScreen.js  # PIN verification
│   │   │   ├── ForgetPinScreen.js       # PIN recovery
│   │   │   ├── useSecurity.js           # Security hook
│   │   │   └── index.js
│   │   │
│   │   └── screens/                 # 50 screen files
│   │       ├── HomeScreen.js        # Main hub
│   │       ├── LoginScreen.js       # Login
│   │       ├── SignupScreen.js      # Registration
│   │       ├── ProfileScreen.js     # User profile
│   │       ├── SettingsScreen.js    # App settings
│   │       ├── SchemeListScreen.js  # Scheme listing
│   │       ├── SchemeDetailScreen.js # Scheme details
│   │       ├── BookmarksScreen.js   # Saved schemes
│   │       ├── ... (50 total)
│   │       └── HelpSupportScreen.js # Help & support
│   │
│   └── backend/
│       ├── main.py                  # FastAPI entry point
│       ├── database.py              # Supabase connection
│       ├── schemas.py               # Pydantic models
│       ├── requirements.txt         # Python dependencies
│       ├── render.yaml              # Render deployment
│       ├── .env                     # Backend secrets
│       │
│       ├── auth/
│       │   ├── dependencies.py      # Auth middleware
│       │   └── token_manager.py     # JWT management
│       │
│       ├── routes/                  # 16 API route files
│       │   ├── auth.py              # Authentication
│       │   ├── schemes.py           # Government schemes
│       │   ├── bookmarks.py         # Bookmarks
│       │   ├── scholarships.py      # Scholarships
│       │   ├── certificates.py      # Certificates
│       │   ├── notifications.py     # Notifications
│       │   ├── ai_chat.py           # AI chat
│       │   ├── calendar.py          # Calendar events
│       │   ├── ... (16 total)
│       │   └── exams.py             # Exam data
│       │
│       ├── scrapers/                # Data scrapers
│       │   ├── schemes.py           # Scheme scraping
│       │   ├── govt_updates.py      # Government updates
│       │   ├── calendar_events.py   # Calendar scraping
│       │   ├── rss_parser.py        # RSS feed parsing
│       │   ├── nrega_api.py         # NREGA API
│       │   └── utils.py             # Scraper utilities
│       │
│       ├── jobs/                    # Scheduled tasks
│       │   ├── scheme_updater.py    # Scheme update job
│       │   └── calendar_updater.py  # Calendar update job
│       │
│       └── migrations/              # Database migrations
│           ├── 001_new_tables.sql
│           ├── 002_reasoning_table.sql
│           ├── ... (10 numbered)
│           ├── 010_scrape_logs.sql
│           ├── seed_schemes.sql
│           └── run_migration.py
```

---

## Features

### Core
- **Smart Scheme Discovery** — 13-filter search (category, age, state, gender, income, education, employment, etc.)
- **Eligibility Checker** — Profile-based scheme matching
- **Bookmark System** — Save schemes for later
- **Application Tracking** — Track scheme application status
- **Document Tracker** — Track required documents

### Modules
- **Scholarships** — Browse, search, filter, bookmark, track scholarships with calendar & progress
- **Certificates** — Browse 17+ certificate categories with search, detail view, and bookmarks
- **Exam Preparation** — Exam results, cutoff tracker, certificate guide
- **Nearby Services** — Map-based CSC center finder
- **Government Updates** — Latest news and notifications
- **Life Events** — Scheme recommendations based on life events
- **Scheme Comparison** — Compare multiple schemes side-by-side
- **AI Chat** — Gemini-powered scheme discovery assistant

### User Experience
- **Bilingual** — Hindi / English toggle
- **Dark / Light Theme** — Full theme support
- **Biometric Auth** — Fingerprint/Face ID login
- **PIN Security** — 4-digit PIN protection
- **Push Notifications** — Real-time updates
- **Calendar** — Government event calendar
- **Referral System** — Share and earn
- **Scam Checker** — Verify if a scheme is genuine

### Home Screen
- Tricolor strip header (saffron, white, green)
- Quick menu (left) with module shortcuts
- 3-dot dropdown menu with settings & actions
- Feature grid cards for quick navigation
- Floating buttons for notifications & AI chat

---

## Screens (53 Total)

| Category | Screens |
|----------|---------|
| **Auth** | Login, Signup, Forgot Password, Profile Completion |
| **Home** | Home, Dashboard, Settings, Profile |
| **Schemes** | Scheme List, Scheme Detail, Filter, Search, Eligibility Checker, Scheme Comparison |
| **Scholarships** | Scholarship List, Scholarship Detail, Scholarship Calendar, Scholarship Progress, Scholarship Tracker |
| **Certificates** | Certificate List, Certificate Detail, Certificate Guide |
| **Documents** | Document Tracker, Download Center |
| **Updates** | Govt Updates, Notifications, Calendar, Event Detail |
| **Services** | Nearby Services (Map), AI Chat, Life Events |
| **Exams** | Exam Preparation, Exam Results, Cutoff Tracker |
| **User** | Bookmarks, Apply Tracking, Referral, Feedback |
| **Security** | Security Setup, Security Verify, Forget PIN |
| **Info** | App Info, Privacy Policy, Terms & Conditions, Help & Support |
| **Other** | Version Update, State Dashboard, Scam Checker |

---

## Backend API

### Base URL
```
https://labhghar.onrender.com/api
```

### Endpoints (16 Route Modules)

| Module | Prefix | Key Endpoints |
|--------|--------|---------------|
| Auth | `/auth` | `POST /signup`, `POST /login`, `GET /me` |
| Schemes | `/schemes` | `GET /`, `GET /{id}`, `GET /search` |
| Bookmarks | `/bookmarks` | `GET /`, `POST /`, `DELETE /{id}` |
| Scholarships | `/scholarships` | `GET /`, `GET /{id}`, `GET /categories` |
| Certificates | `/certificates` | `GET /`, `GET /{id}`, `GET /categories`, `POST /bookmarks` |
| Notifications | `/notifications` | `GET /`, `POST /register-push` |
| AI Chat | `/ai-chat` | `POST /chat` |
| Calendar | `/calendar` | `GET /events`, `GET /{id}` |
| Feedback | `/feedback` | `POST /`, `GET /faqs` |
| Exams | `/exams` | `GET /results`, `GET /cutoffs` |
| Referrals | `/referrals` | `POST /generate`, `GET /validate` |
| Life Events | `/life-events` | `GET /`, `GET /{event}/schemes` |
| Nearby Services | `/nearby` | `GET /centers`, `GET /centers/{id}` |
| Application Tracking | `/applications` | `GET /`, `POST /`, `PUT /{id}` |
| Updates | `/updates` | `GET /` |
| Scraper | `/scraper` | `POST /run`, `GET /status` |

---

## Database

**Engine:** Supabase (PostgreSQL) with Row Level Security (RLS)

### Key Tables

| Table | Purpose |
|-------|---------|
| `users` | User accounts |
| `profiles` | User profile data (age, category, state, income, etc.) |
| `schemes` | Government scheme catalog |
| `bookmarks` | User scheme bookmarks |
| `scholarships` | Scholarship listings |
| `certificates` | Certificate categories & providers |
| `certificate_bookmarks` | Certificate bookmarks |
| `calendar_events` | Government calendar events |
| `govt_updates` | Government news/updates |
| `notifications` | User notifications |
| `applications` | Application tracking |
| `life_events` | Life event scheme mappings |
| `nearby_centers` | CSC/service centers |
| `scrape_logs` | Scraper run logs |
| `feedback` | User feedback |

### Migrations

10 numbered migration files (`001` through `010`) plus seed data:
- Table creation
- RLS policies
- Indexes
- Seed data (schemes, certificates, services)

---

## Authentication

**Custom JWT system** (not Supabase Auth)

1. User signs up → Password hashed with bcrypt → Stored in `users` table
2. User logs in → Password verified → JWT token issued (python-jose)
3. Token stored in Expo SecureStore on device
4. All API requests include `Authorization: Bearer <token>` header
5. Backend validates JWT via `get_current_user()` dependency

**Security Features:**
- Biometric authentication (Expo Local Auth)
- 4-digit PIN protection
- Secure token storage (Expo SecureStore)

---

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- Expo CLI (`npm install -g expo-cli`)
- Supabase account
- Google Gemini API key

### Frontend Setup

```bash
cd labhghar_app
npm install
cp .env.local.example .env.local    # Set API URL
npx expo start
```

### Backend Setup

```bash
cd labhghar_app/backend
python -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                # Set Supabase + Gemini keys
python main.py
```

### Database Setup

1. Create Supabase project
2. Run migrations in order (`001` through `010`) via Supabase SQL Editor
3. Run `seed_schemes.sql` for initial data

---

## Environment Variables

### Frontend (`labhghar_app/.env.local`)

```env
EXPO_PUBLIC_API_URL=https://labhghar.onrender.com/api
```

### Backend (`labhghar_app/backend/.env`)

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key
GEMINI_API_KEY=your-google-gemini-key
JWT_SECRET=your-jwt-secret
```

---

## Deployment

### Mobile App (EAS Build)

```bash
cd labhghar_app
eas build --platform android
eas build --platform ios
```

**Android Package:** `com.panditmadhav.labhghar`

### Backend (Render.com)

```yaml
# render.yaml
services:
  - type: web
    name: labhghar-api
    runtime: python
    buildCommand: pip install -r requirements.txt
    startCommand: uvicorn main:app --host 0.0.0.0 --port $PORT
```

### Background Jobs

- **Scheme Updater:** Runs every 6 hours
- **Calendar Updater:** Runs every 24 hours
- **Current Affairs:** Daily cron at 2:00 AM UTC

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Conventions

- **Screens:** One file per screen in `src/screens/`
- **Context:** Global state in `src/context/`
- **API:** All API calls in `src/api/client.js`
- **Backend Routes:** One file per module in `backend/routes/`
- **Migrations:** Numbered sequentially in `backend/migrations/`
- **i18n:** Use `LanguageContext` for all user-facing strings
- **Theming:** Use `ThemeContext` colors for all styling

---

## License

This project is licensed under the MIT License — see the [LICENSE](labhghar_app/LICENSE) file for details.

---

<p align="center">Made with ❤️ for Indian Citizens</p>
