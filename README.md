# RootNet 🌍🌱

> **AI-powered ecosystem restoration at your fingertips.** Click on the globe, snap a photo, get a detailed restoration plan. Collaborate with your community to heal ecosystems together.

**RootNet** is an open-source web platform that makes ecosystem restoration accessible, data-driven, and collaborative. Whether you're a farmer, indigenous community, student, or volunteer, this tool helps you understand local biodiversity, plan restoration strategies, and track community impact in real-time.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** >= 16.x
- **npm** >= 8.x
- **PostgreSQL** database (local or remote)
- **Mistral API key** (free tier available)
- **GBIF, iNaturalist, Tavily API keys** (all free)

### Installation

```bash

# Install root dependencies
npm install

# Install client dependencies
cd client && npm install && cd ..

# Install server dependencies
cd server && npm install && cd ..
```

### Environment Setup

Create a `.env` file in the `server/` directory:

```env
# Database
DATABASE_URL=database_url_here

# AI & APIs
MISTRAL_API_KEY=your_mistral_key_here
TAVILY_API_KEY=your_tavily_key_here

# Server
PORT=5000
NODE_ENV=development
```

### Database Initialization

```bash
# Run migrations
npm run migrate

# (Optional) Seed with demo data
npm run seed
```

### Run Development Servers

```bash
# From project root — runs client (Vite) + server (Node) in parallel
npm run dev
```

- **Client** (React + Vite): `http://localhost:5173`
- **Server** (Express + Node): `http://localhost:5000`

---

## 📊 Project Structure

```
rootnet/
├── client/                          # React 18 frontend
│   ├── src/
│   │   ├── components/              # Reusable React components
│   │   │   ├── AccessibilityPanel.jsx
│   │   │   ├── ActionImpact.jsx
│   │   │   ├── EcoDashboard.jsx     # Overview stats
│   │   │   ├── Globe3D.jsx          # 3D interactive globe (Three.js)
│   │   │   ├── OwenChat.jsx         # AI assistant
│   │   │   ├── RestorationPlan.jsx  # Plan details
│   │   │   ├── SpeciesCard.jsx      # Species display
│   │   │   └── ...
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx      # Entry point
│   │   │   ├── MapPage.jsx          # Ecosystem map view
│   │   │   ├── SubmitPage.jsx       # Report creation (drag & drop)
│   │   │   ├── ReportPage.jsx       # 6-tab report viewer
│   │   │   └── ImpactStoriesPage.jsx
│   │   ├── services/
│   │   │   └── api.js              # Axios HTTP client
│   │   ├── context/
│   │   │   └── ThemeContext.jsx    # Dark mode state
│   │   ├── hooks/
│   │   │   └── useTheme.js
│   │   ├── App.jsx                 # Root component + routing
│   │   └── main.jsx                # Entry point
│   ├── public/
│   │   └── prompter.html           # Teleprompter for demo
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── server/                          # Express backend
│   ├── src/
│   │   ├── index.js                # Server entry + routes
│   │   ├── routes/
│   │   │   ├── reports.js          # POST /reports (create report)
│   │   │   ├── species.js          # GET species data
│   │   │   ├── chat.js             # POST chat (Owen AI)
│   │   │   └── context.js          # GET context data
│   │   ├── services/
│   │   │   ├── mistral.js          # LLM analysis + plan generation
│   │   │   ├── gbif.js             # GBIF biodiversity data
│   │   │   ├── inaturalist.js      # iNaturalist API
│   │   │   ├── geocoding.js        # Location lookup
│   │   │   ├── sourceTracker.js    # Reference tracking
│   │   │   └── tavily.js           # Fact verification
│   │   └── db/
│   │       ├── index.js            # PostgreSQL connection
│   │       ├── migrate.js          # Schema setup
│   │       └── seed.js             # Demo data for development
│   └── package.json
├── package.json                     # Root (orchestration)
└── README.md                        # You are here!
```

---

## 🏗️ Architecture Overview

### High-Level Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      USER (Web Browser)                          │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ (React 18 + Vite)
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                  FRONTEND (React SPA)                            │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐      │
│  │ Landing Page │  │  3D Globe    │  │  Report Viewer    │      │
│  │ (Branding)   │  │ (Click to    │  │  (6 tabs:         │      │
│  │              │  │  select      │  │   - Overview      │      │
│  │ ┌─────────┐  │  │  location)   │  │   - Species       │      │
│  │ │ Access  │  │  │              │  │   - Plan          │      │
│  │ │ Button  │  │  │ ┌──────────┐ │  │   - Actions       │      │
│  │ └─────────┘  │  │ │ Leaflet  │ │  │   - Analysis      │      │
│  │              │  │ │ Activity │ │  │   - Pueblos       │      │
│  │              │  │ │ Feed     │ │  │                   │      │
│  │              │  │ └──────────┘ │  │                   │      │
│  └──────────────┘  └──────────────┘  └───────────────────┘      │
│       │                    │                    ▲                │
│       └────────────────────┼────────────────────┘                │
│                            │                                     │
│                  (Axios HTTP Requests)                           │
└────────────────┬───────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                  BACKEND (Express + Node)                        │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │             Request Handler Layer                        │   │
│  │  POST /reports        → Create report                    │   │
│  │  GET  /species/:id    → Fetch species                    │   │
│  │  POST /chat          → Owen AI chat                      │   │
│  │  GET  /context/:id   → Report context                    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │          Service Layer (Orchestration)                   │   │
│  │                                                          │   │
│  │  ┌────────────────┐  ┌────────────────┐                │   │
│  │  │ Mistral        │  │ GBIF Client    │                │   │
│  │  │ (Image Analysis│  │ (Biodiversity) │                │   │
│  │  │ + LLM Plans)   │  │                │                │   │
│  │  └────────────────┘  └────────────────┘                │   │
│  │                                                          │   │
│  │  ┌────────────────┐  ┌────────────────┐                │   │
│  │  │ iNaturalist    │  │ Tavily Search  │                │   │
│  │  │ (Observations) │  │ (Verification) │                │   │
│  │  └────────────────┘  └────────────────┘                │   │
│  │                                                          │   │
│  │  ┌──────────────────────┐                              │   │
│  │  │ Geocoding Service    │                              │   │
│  │  │ (Location Lookup)    │                              │   │
│  │  └──────────────────────┘                              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │      Data Layer (PostgreSQL + External APIs)            │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                 │
      ┌──────────┼──────────┬──────────┬──────────┐
      ▼          ▼          ▼          ▼          ▼
   ┌─────┐  ┌─────────┐ ┌────────┐ ┌───────┐ ┌────────┐
   │ PG  │  │ GBIF    │ │iNat    │ │Mistral│ │Tavily  │
   │ DB  │  │ API     │ │ API    │ │ API   │ │ API    │
   └─────┘  └─────────┘ └────────┘ └───────┘ └────────┘
```

### Data Flow: Creating a Report

```
1. User clicks globe location + uploads photo (optional)
   │
2. Frontend calls POST /reports { lat, lng, photo }
   │
3. Backend pipeline:
   ├─ Extract image metadata (if photo exists)
   ├─ Query GBIF for species occurrences in region
   ├─ Query iNaturalist for community observations
   ├─ Call Mistral Pixtral to analyze photo (species detection)
   ├─ Call Mistral LLM to generate restoration plan
   ├─ Verify recommendations with Tavily search
   └─ Store report + results in PostgreSQL
   │
4. Frontend receives report ID + initial data
   │
5. User views 6-tab report interface
   ├─ Overview: ecosystem health score + key stats
   ├─ Species: detected species (grid) + field guide
   ├─ Plan: restoration roadmap (3 phases)
   ├─ Actions: log community actions
   ├─ Analysis: radar chart + systems thinking
   └─ Pueblos: indigenous context + generational impact
   │
6. Community can log actions → health score updates in real-time
```

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose | Version |
|---|---|---|
| **React** | UI library & components | 19.2.4 |
| **Vite** | Module bundler & dev server | 8.0.1 |
| **React Router** | Client-side routing | 7.14.0 |
| **Framer Motion** | Smooth animations | 12.38.0 |
| **Three.js** | 3D globe visualization | 0.183.2 |
| **Leaflet** | Interactive map | 1.9.4 |
| **Recharts** | Data visualization (charts) | 3.8.1 |
| **Tailwind CSS** | Utility-first styling | 3.4.19 |
| **Axios** | HTTP client | 1.14.0 |
| **Lenis** | Smooth scrolling | 1.3.21 |

### Backend

| Technology | Purpose | Version |
|---|---|---|
| **Node.js** | Runtime | 16+ |
| **Express** | Web framework | 4.19.2 |
| **PostgreSQL** | Relational database | Latest |
| **Mistral AI** | LLM + image analysis | 1.5.0 |
| **pg** | PostgreSQL client | 8.11.5 |
| **Multer** | File upload handling | 2.1.1 |
| **CORS** | Cross-origin requests | 2.8.5 |
| **dotenv** | Environment variables | 16.4.5 |

### External APIs (All Free / Open)

| API | Purpose | Data |
|---|---|---|
| **GBIF** | Global Biodiversity Information | 2B+ species occurrences |
| **iNaturalist** | Citizen science platform | Community observations + photos |
| **Mistral** | Open LLM + image analysis | Pixtral vision model |
| **Tavily** | Search & verification | Fact-checking against web sources |
| **OpenStreetMap** | Geocoding & mapping | Location data |

---

## 📡 API Endpoints

### Reports

#### Create Report (POST)
```http
POST /reports
Content-Type: multipart/form-data

{
  "lat": 10.5,
  "lng": -62.5,
  "photo": <binary> [optional]
}

Response: 202 Accepted
{
  "id": "report_abc123",
  "status": "generating",
  "message": "Report generation in progress..."
}
```

#### Get Report (GET)
```http
GET /reports/:id

Response: 200 OK
{
  "id": "report_abc123",
  "lat": 10.5,
  "lng": -62.5,
  "health_score": 68,
  "ecosystem_type": "Tropical Wetland",
  "species": [
    { "name": "Vochysia divergens", "status": "plant", "priority": "high" },
    { "name": "Brachiaria grasses", "status": "remove", "priority": "immediate" }
  ],
  "plan": {
    "toRemove": "Remove invasive Brachiaria grasses...",
    "toPlant": "Plant native Vochysia divergens...",
    "priorityActions": ["Clear invasive species", "Prepare soil", "Plant seedlings"]
  },
  "actions": [
    { "user_id": "jk123", "action_type": "planted", "timestamp": "2025-04-05T14:32:00Z" }
  ],
  "submitted_at": "2025-04-05T12:00:00Z"
}
```

### Species

#### Get Species Data (GET)
```http
GET /species/:reportId

Response: 200 OK
{
  "species": [
    {
      "id": "gbif_123",
      "name": "Vochysia divergens",
      "commonName": "Cambará",
      "status": "plant",
      "occurrences": 245,
      "inatObservations": 52,
      "threatLevel": "low"
    }
  ]
}
```

### Chat

#### Owen AI Chat (POST)
```http
POST /chat
Content-Type: application/json

{
  "reportId": "report_abc123",
  "message": "What should I plant first?",
  "conversationHistory": []
}

Response: 200 OK
{
  "reply": "Start with clearing the invasive Brachiaria grasses in the first 2 weeks...",
  "sources": ["Report Plan", "GBIF Data", "iNaturalist Community"]
}
```

### Context

#### Get Report Context (GET)
```http
GET /context/:reportId

Response: 200 OK
{
  "regionName": "Esteros del Ibera, Argentina",
  "biome": "Tropical Wetland",
  "climate": "Subtropical Humid",
  "elevation": 78,
  "protectedStatus": "Ramsar Wetland",
  "generalizedPlans": {}
}
```

---

## 🚀 Deployment

### Deploy Frontend (Vercel / Netlify)

```bash
cd client
npm run build
# Upload dist/ folder to Vercel or Netlify
```

### Deploy Backend (Render / Railway / Docker)

```bash
# Option 1: Render.com
push to GitHub → connect repo → Render detects Node.js → deploy

# Option 2: Docker
docker build -t rootnet-server .
docker run -p 5000:5000 rootnet-server
```

### Environment Variables (Production)

Set in your deployment platform:
```
DATABASE_URL=postgresql://...
MISTRAL_API_KEY=...
TAVILY_API_KEY=...
PORT=5000
NODE_ENV=production
```

---

## 🤝 Contributing

We're building this with the community. Here's how to help:

### Getting Started

1. **Fork the repo** on GitHub
2. **Create a feature branch**: `git checkout -b feature/your-feature`
3. **Make your changes** (see guidelines below)
4. **Test locally**: `npm run dev`
5. **Commit**: `git commit -m "Add your feature"`
6. **Push & open a PR**

### What We Need Help With

- **Localization** — Translate to Spanish, Portuguese, Guarani, Q'eqchi'
- **Mobile** — React Native client for offline teams
- **Community moderation** — Build the verification system for AI recommendations
- **Indigenous knowledge** — Record oral restoration practices, integrate with AI
- **Impact tracking** — Satellite imagery integration
- **Bug fixes** — Check the [Issues](https://github.com/yourrepo/issues) tab

### Code Style

- Use **Prettier** for formatting (run `npm run lint`)
- Comment complex logic
- Keep components under 250 lines
- Use meaningful variable names (no `x`, `d`, `tmp`)

### Testing

```bash
# Frontend
cd client && npm run lint

# Backend (TODO: add test suite)
npm test
```

---

## 📝 License

This project is open source under the **MIT License**. See [LICENSE](./LICENSE) for details.

Use it, modify it, deploy it. Just give credit to RootNet.

---


**Built with 💚 for the Earth. Fork, contribute, restore.**
