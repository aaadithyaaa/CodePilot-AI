# CodePilot AI

An AI-powered Developer Productivity Platform. Upload a project as a `.zip`,
and CodePilot AI scans it to detect technologies, map the folder structure,
compute statistics, score code quality, scan for security issues, detect
duplicate code, generate improvement suggestions, and produce a downloadable
PDF report — all through a clean web dashboard.

Built on the stack specified in the project spec: **React + Tailwind CSS +
shadcn-style components** (frontend), **Node.js + Express + MongoDB + JWT**
(backend), and a **Python analysis engine** for the actual scanning.

## About this build vs. the full specification

The uploaded specification is a 301-page master document covering an
extremely large product surface (public marketing site, full auth flows,
a multi-tab analysis dashboard, profile/settings, backend architecture,
deployment/DevOps, and a full QA plan). Implementing every page of copy and
every edge-case screen from that document is a multi-week effort on its own.

What's in this repo is a **complete, working, end-to-end implementation of
the core product**: every major feature category from the spec (auth,
upload, tech detection, folder explorer, statistics, code quality, security
scanning, duplicate detection, AI-style suggestions, PDF reports, dashboard,
history, profile/settings) is implemented and functional, using the exact
tech stack requested. It's intentionally built as a clean, extensible
foundation rather than a mockup — you can run it right now, upload a real
project, and get a real analysis and a real PDF report.

If you'd like, this can be extended further in follow-up passes: closer
visual matching to specific pages of the spec, the additional secondary
screens (e.g. detailed analysis history filters, richer settings), automated
tests, and deployment configs.

## Project structure

```
codepilot-ai/
├── backend/             Express API, MongoDB models, JWT auth, file upload
├── analysis-engine/     Python scanner: tech detection, quality, security,
│                        duplicates, suggestions, PDF report generation
├── frontend/             React + Vite + Tailwind CSS dashboard
└── docker-compose.yml    Local MongoDB for development
```

## Prerequisites

- Node.js 18+
- Python 3.9+
- MongoDB (local via Docker, or a MongoDB Atlas connection string)

## Setup

### 1. Database

```bash
docker compose up -d      # starts MongoDB on localhost:27017
```
Or use a MongoDB Atlas URI instead — just set `MONGO_URI` below.

### 2. Analysis engine (Python)

```bash
cd analysis-engine
pip install -r requirements.txt
```

### 3. Backend

```bash
cd backend
npm install
cp .env.example .env      # edit JWT_SECRET, MONGO_URI, PYTHON_BIN if needed
npm run dev                # or: npm start
```
Runs on `http://localhost:5000`.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173` and proxies `/api` and `/reports` to the
backend automatically (see `vite.config.js`).

## Using it

1. Open `http://localhost:5173`, create an account, sign in.
2. Go to **New Analysis**, upload any project as a `.zip`.
3. CodePilot AI extracts it, runs the Python analysis engine, and stores the
   results in MongoDB.
4. View the results across the **Overview / Structure / Statistics /
   Code Quality / Security / Duplicates** tabs, or download the generated
   PDF report.

## How the analysis engine works

`analysis-engine/analyze.py` orchestrates a set of focused analyzers:

- `tech_detector.py` — language stats by extension + config-file /
  `package.json` / `requirements.txt` signature matching for frameworks
- `structure.py` — recursive folder tree (used by the Folder Explorer tab)
- `statistics.py` — file counts, LOC, comment ratio, largest files
- `quality.py` — function-level complexity (decision-point counting),
  long-function detection, naming heuristics, a maintainability index and
  letter grade
- `security.py` — regex-based scan for hardcoded secrets, credentials,
  unsafe TLS config, eval usage, SQL string concatenation, etc.
- `duplicates.py` — normalized line-block hashing to find repeated code
- `suggestions.py` — rule-based recommendations generated from the other
  analyzers' output (documented as "AI Suggestions" per the spec; swap in a
  real LLM call here if you want live model-generated suggestions)

`generate_report.py` turns the same JSON result into a formatted PDF using
ReportLab.

## Notes on the "AI Suggestions" feature

The spec calls for AI-based improvement suggestions. This build ships a
rule-based suggestion engine (fast, free, deterministic, no external API key
required) driven off the other analyzers' findings. To make it call a real
LLM instead, replace the body of `generate_suggestions()` in
`analysis-engine/analyzers/suggestions.py` with a call to the model of your
choice, passing in the `overview`/`stats`/`quality`/`security`/`duplicates`
JSON as context.
