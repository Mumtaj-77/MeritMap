# MeritMap — Indian Scholarship Eligibility Matcher

**MeritMap** is a full-stack MERN application built for the Frigga Cloud Labs internship assignment. It helps students in India discover active scholarships, evaluate their eligibility against structured rules with clear pass/fail explanations, save match snapshots, and manage scholarship records through a protected admin panel.

---

## 1. Problem Statement & Solution

Students in India often struggle to navigate scattered scholarship portals and vague eligibility criteria. MeritMap centralizes Indian scholarships in one searchable dashboard and pairs them with a deterministic **rule engine** that evaluates a student's profile against every active scholarship, clearly showing **which rules passed** and **which rules failed**.

---

## 2. Key Features

- **Overview Dashboard**: Live KPI cards (Active Scholarships, Closing in 14 Days, Categories, Top Category), search by scholarship/provider, category filter, and closing-soon toggle sorted by deadline.
- **Eligibility Matcher**: Structured student profile form with required-field validation, evaluating profiles against MongoDB scholarship rules and displaying eligible vs. ineligible matches sorted by score with rule-level explanations (`passedRules` / `failedRules`).
- **Saved Matches**: Save a student's profile and match snapshot to MongoDB (`POST /api/matches`) and reload saved snapshots anytime (`GET /api/matches`).
- **Protected Admin Panel**: Create, edit, and delete scholarships (`POST`/`PUT`/`DELETE /api/scholarships`) protected by an `x-admin-key` header stored only in React state (never hardcoded).
- **Idempotent Seeding**: Repeatable seed script populating 9 realistic Indian scholarships exercising all 5 rule operators (`lte`, `gte`, `eq`, `in`, `notIn`).

---

## 3. Tech Stack

- **Frontend**: React, Vite (`v6.4.6`), plain CSS (responsive layout)
- **Backend**: Node.js, Express
- **Database**: MongoDB with Mongoose 9
- **Validation**: Zod 4
- **Testing**: Node test suite for the eligibility rule engine (16 passing tests)

---

## 4. Architecture & Rule Engine

```text
MeritMap/
├── client/                  # Vite + React frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx          # Overview, Matcher, Saved Matches, Admin Panel
│       ├── api.js           # API helper layer
│       ├── main.jsx
│       └── styles.css
└── server/                  # Express + MongoDB backend
    ├── package.json
    ├── .env.example
    └── src/
        ├── app.js           # CORS, JSON parser, routes, 404, error handler
        ├── server.js        # dotenv, MongoDB connection, HTTP listener
        ├── controllers/
        │   └── scholarshipController.js
        ├── middleware/
        │   ├── adminAuth.js     # x-admin-key guard (fails closed)
        │   └── errorHandler.js  # Zod/Mongoose formatter & safe 500s
        ├── models/
        │   ├── Scholarship.js
        │   └── SavedMatch.js
        ├── routes/
        │   ├── scholarshipRoutes.js
        │   └── matchRoutes.js
        ├── scripts/
        │   └── seed.js          # Idempotent upsert for 9 scholarships
        ├── utils/
        │   └── ruleEngine.js    # Supports: lte, gte, eq, in, notIn
        └── validators/
            └── scholarshipValidator.js
```

### Supported Rule Operators

| Operator | Meaning |
|----------|---------|
| `lte` | Student value ≤ rule value (e.g., max annual family income) |
| `gte` | Student value ≥ rule value (e.g., minimum percentage) |
| `eq` | Student value equals rule value (e.g., citizenship) |
| `in` | Student value is in allowed list (e.g., eligible categories/states) |
| `notIn` | Student value is not in excluded list |

---

## 5. API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/scholarships` | Public | List active scholarships (supports category & closing-soon filters) |
| `GET` | `/api/scholarships/stats` | Public | Aggregate KPI counts (active, closing in 14 days, categories) |
| `POST` | `/api/scholarships/match` | Public | Evaluate a student profile using `ruleEngine.js` |
| `POST` | `/api/scholarships` | `x-admin-key` | Create a new scholarship |
| `PUT` | `/api/scholarships/:id` | `x-admin-key` | Update an existing scholarship |
| `DELETE` | `/api/scholarships/:id` | `x-admin-key` | Delete a scholarship |
| `GET` | `/api/matches` | Public | List saved match snapshots |
| `POST` | `/api/matches` | Public | Save a match snapshot for a student |

---

## 6. Environment Variables

Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/meritmap
ADMIN_KEY=your-secret-admin-key
```

> **Security note**: `adminAuth.js` fails closed—if `ADMIN_KEY` is missing or invalid, write requests are rejected. Never commit `server/.env`.

Optional frontend override (`client/.env`):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 7. Local Setup & Running

### 1. Clone the repository

```bash
git clone [https://github.com/Mumtaj-77/MeritMap.git](https://github.com/Mumtaj-77/MeritMap.git)
cd MeritMap
```

### 2. Backend setup & seed

```bash
cd server
npm install
# Create .env from .env.example and fill in MONGODB_URI and ADMIN_KEY
node src/scripts/seed.js
npm start
```

The API will run at `http://localhost:5000`.

### 3. Frontend setup (in a second terminal)

```bash
cd client
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

### 4. Production build (frontend)

```bash
cd client
npm run build
```

---

## 8. AI-Assisted Development Log (Code0)

- **Code0 Task #3 — Mongoose Models & Zod 4 Validators (`Scholarship.js`, `SavedMatch.js`, `scholarshipValidator.js`)**
  - *How it helped:* Generated the Mongoose 9 schemas (with deadline index, rules operator enum, and `SavedMatch` snapshot reference) plus Zod 4 create/update and student-profile evaluation schemas.
  - *Verification:* Confirmed all three modules load without connecting to MongoDB, finite numeric strings coerce properly, `0` stays valid, and blank strings (`""`) aren't converted to `0`. All 16 backend tests remained passing.
- **Code0 Task #4 — Express Backend Layer, Admin Auth & Seed Script**
  - *How it helped:* Implemented centralized error handling, `x-admin-key` write protection, CRUD/stats/match controllers and routes, Express `app.js` + `server.js` startup, and an idempotent seed script with 9 Indian scholarships covering all 5 rule operators (`lte`, `gte`, `eq`, `in`, `notIn`).
  - *Verification:* Confirmed `ruleEngine.js` and its tests remained untouched, `npm test --prefix server` passed (16/16), `require('./server/src/app')` loaded cleanly, and `seed.js` seeded all 9 scholarships into MongoDB.
- **Code0 Task #5 — React Frontend (`client/`)**
  - *How it helped:* Scaffolded a Vite + React frontend (`package.json`, `index.html`, `vite.config.js`, `main.jsx`, `App.jsx`, `api.js`, `styles.css`) wired to the Express API with Overview KPIs/filters, Eligibility Matcher, Saved Matches, and an in-memory `x-admin-key` Admin Panel.
  - *Issues caught & fixed:*
    1. `npm install --prefix client` hit an `ENOENT` on Windows looking for a root `package.json`; ran `npm install` and `npm run build` directly inside `client/` (0 vulnerabilities, built cleanly).
    2. Fixed a runtime `ReferenceError: filteredScholarships is not defined` inside `Dashboard` in `client/src/App.jsx` found during browser testing.
    3. Refined the Eligibility Matcher form (renamed to *Class 10 percentage* and *Undergraduate percentage (if applicable)*, marked core required fields with `*`) and replaced generic sparkle icons with compass/award scholarship icons.

---

## 9. Testing & Verification

- **Backend unit tests**:
  ```bash
  npm test --prefix server
  ```
  16/16 tests passing for the rule engine.
- **Manual end-to-end verification**:
  - Verified MongoDB seed (`Seeded 9 scholarships.`) and server startup on port `5000`.
  - Verified Overview KPIs, search, category filter, and closing-soon toggle against live MongoDB data.
  - Verified Eligibility Matcher rule explanations, Saved Matches persistence across refreshes, and Admin Panel auth protection and CRUD flows.
  - Verified production frontend build (`vite build`) completes cleanly with 0 errors.

---

## Repository

Public GitHub repository: **https://github.com/Mumtaj-77/MeritMap**