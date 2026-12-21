# MeritMap — Indian Scholarship Eligibility Matcher

**MeritMap** is a full-stack **MERN** application built for the **Frigga Cloud Labs** Software Developer Intern technical assessment. It helps students in India discover active scholarships, evaluate their eligibility against structured rules with clear pass/fail explanations, save match snapshots to MongoDB, and manage scholarship records through a protected admin panel.

- **Repository:** [https://github.com/Mumtaj-77/MeritMap](https://github.com/Mumtaj-77/MeritMap)
- **Live Frontend (Vercel):** [https://merit-map.vercel.app](https://merit-map.vercel.app)
- **Live Backend API (Render):** [https://meritmap-gg6b.onrender.com](https://meritmap-gg6b.onrender.com)
- **Health Check:** [https://meritmap-gg6b.onrender.com/api/health](https://meritmap-gg6b.onrender.com/api/health)

> **Note for reviewers:** The backend is hosted on Render's free tier, which spins down after inactivity. The first request after an idle period may take **~50 seconds** to wake up.

---

## 1. Problem Statement & Solution

Students in India often struggle to navigate scattered scholarship portals and vague eligibility criteria. **MeritMap** solves this by centralizing Indian scholarships in a single searchable dashboard and pairing them with a deterministic **rule engine** that checks a student's profile against every active scholarship—clearly showing **which rules passed** and **which rules failed** before they apply.

---

## 2. Features & Functionality

- **Overview Dashboard**: Displays live KPI cards backed by MongoDB (**Active Scholarships**, **Closing in 14 Days**, **Categories**, and **Most Opportunities**), along with search by scholarship/provider, category filter, and a closing-soon toggle.
- **Eligibility Matcher**: Guided student profile form with required-field indicators (`*`) that evaluates income, academic scores (Class 10, Class 12, Undergraduate), social category, state/UT, citizenship, education level, course/subject, gender, disability percentage, and school type.
- **Transparent Match Results**: Ranks eligible scholarships with rule-level pass/fail explanations (e.g., *Annual family income at most INR 15 lakh*, *Class 12 score at least 60%*, *Indian citizenship*).
- **Student Authentication & Saved Matches**: Supports JWT-based student authentication (`jsonwebtoken` + `bcryptjs`) and lets students save a profile and match snapshot directly to MongoDB (`POST /api/matches`) and revisit saved shortlists anytime (`GET /api/matches`).
- **Protected Admin Panel**: Create, edit, and delete scholarship records (`POST`/`PUT`/`DELETE /api/scholarships`) protected by an `x-admin-key` header stored only in browser session state (never hardcoded in the frontend).
- **Idempotent Seeding**: Repeatable seed script that populates **9 realistic Indian scholarships** covering all 5 rule operators (`lte`, `gte`, `eq`, `in`, `notIn`).

---

## 3. Technologies Used

| Layer | Technology |
|-------|------------|
| **Frontend** | React, Vite (`v6.4.6`), plain CSS (`client/src/styles.css`) |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Production) / MongoDB (Local) with Mongoose 9 |
| **Authentication & Validation** | JWT (`jsonwebtoken`), `bcryptjs`, Zod 4 |
| **Hosting & Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |
| **Testing** | Node.js test suite for the eligibility rule engine (16 passing unit tests) |
| **AI Tool** | Code0 VS Code Extension (`frigga.code0`) |

---

## 4. Application Architecture

```text
MeritMap/
├── screenshots/                 # App screenshots used in this README
│   ├── overview.png
│   ├── matcher.png
│   ├── match-results.png
│   ├── saved-matches.png
│   └── admin_panel.png
├── client/                      # Vite + React frontend (deployed on Vercel)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx              # Overview, Matcher, Saved Matches, Admin Panel
│       ├── api.js               # API request helper layer
│       ├── main.jsx
│       └── styles.css           # Responsive custom CSS
└── server/                      # Express + MongoDB backend (deployed on Render)
    ├── package.json
    ├── .env.example
    └── src/
        ├── app.js               # CORS, JSON parser, routes, 404, error handler
        ├── server.js            # dotenv, MongoDB connection, HTTP listener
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

### API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Backend health check endpoint |
| `GET` | `/api/scholarships` | Public | List active scholarships (supports category & closing-soon filters) |
| `GET` | `/api/scholarships/stats` | Public | Aggregate KPI counts (active, closing in 14 days, categories) |
| `POST` | `/api/scholarships/match` | Public | Evaluate a student profile using `ruleEngine.js` |
| `POST` | `/api/scholarships` | `x-admin-key` | Create a new scholarship |
| `PUT` | `/api/scholarships/:id` | `x-admin-key` | Update an existing scholarship |
| `DELETE` | `/api/scholarships/:id` | `x-admin-key` | Delete a scholarship |
| `GET` | `/api/matches` | Public / JWT | List saved match snapshots |
| `POST` | `/api/matches` | Public / JWT | Save a match snapshot for a student |

---

## 5. Setup & Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local instance on `127.0.0.1:27017` or a MongoDB Atlas URI)
- **Git**

### 1. Clone the repository

```bash
git clone [https://github.com/Mumtaj-77/MeritMap.git](https://github.com/Mumtaj-77/MeritMap.git)
cd MeritMap
```

### 2. Configure environment variables

Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/meritmap
JWT_SECRET=your-jwt-secret
ADMIN_KEY=your-secret-admin-key
```

> **Security note:** `adminAuth.js` fails closed—if `ADMIN_KEY` is missing or invalid, write requests (`POST`, `PUT`, `DELETE`) are rejected. Never commit `server/.env` or expose real credentials in the repository.

Optional frontend override (`client/.env`):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

---

## 6. Instructions to Run the Application

### 1. Seed the database & start the backend

```bash
cd server
npm run seed
npm start
```

Expected output includes `Seeded 9 scholarships.` and the Express API listens on **`http://localhost:5000`**.

### 2. Start the frontend (in a second terminal)

```bash
cd client
npm run dev
```

Open the URL printed by Vite (typically **`http://localhost:5173`**).

### 3. Run backend unit tests

```bash
npm test --prefix server
```

### 4. Production build (frontend)

```bash
cd client
npm run build
```

---

## 7. Deployment

- **Backend (Render):** Deployed from `server/` using `npm install` (build) and `npm start` (start). Configured environment variables: `NODE_ENV=production`, `MONGODB_URI` (MongoDB Atlas), `JWT_SECRET`, and `ADMIN_KEY`.
- **Database (MongoDB Atlas):** Cloud cluster configured with `0.0.0.0/0` network access for dynamic Render IPs and seeded using `npm run seed`.
- **Frontend (Vercel):** Deployed with **Root Directory** set to `client`, **Framework Preset** set to `Vite`, and `VITE_API_BASE_URL` set to `https://meritmap-gg6b.onrender.com/api`.

---

## 8. Screenshots

### Overview Dashboard
Live KPIs (`9` active scholarships, `0` closing in 14 days, `8` categories, top category `Need-Based`), search, category filter, and closing-soon toggle backed by MongoDB.

![MeritMap Overview Dashboard](screenshots/overview.png)

### Eligibility Matcher Form
Guided student profile form with required-field indicators (`*`) covering income, academic percentages, category, state/UT, citizenship, education level, and gender.

![MeritMap Eligibility Matcher](screenshots/matcher.png)

### Match Results & Rule Explanations
Ranked eligible scholarships showing exact passed rules against the student's profile values, with a one-click **Save snapshot** action.

![MeritMap Match Results](screenshots/match-results.png)

### Saved Matches
Saved student shortlists persisted in MongoDB, displaying profile detail counts, total checked scholarships, and eligible matches across refreshes.

![MeritMap Saved Matches](screenshots/saved-matches.png)

### Protected Admin Panel
Session-based `x-admin-key` access gate protecting scholarship creation, editing, and deletion on the backend.

![MeritMap Admin Panel](screenshots/admin_panel.png)

---

## 9. AI Development Experience (Code0)

I used the **Code0 VS Code Extension** (`frigga.code0`) as an engineering assistant throughout development—primarily to accelerate boilerplate generation (Mongoose schemas, Zod validators, Express MVC scaffolding, and React UI views) and to help trace runtime errors. Rather than accepting generated code blindly, I independently reviewed and verified each layer: running unit tests after every change, checking environment loading and MongoDB seeding manually, testing API endpoints and auth rejection behavior, and catching UI/runtime bugs through live browser testing.

### Work Completed Independently
- Chose the **MeritMap** concept, problem statement, scholarship domain scope, and core eligibility workflows.
- Configured `server/.env`, connected local and cloud MongoDB Atlas, executed the idempotent seed script, and deployed both services (Render and Vercel).
- Performed end-to-end manual testing across all user flows (Overview filters, rule explanations, Saved Matches persistence across refreshes, negative/positive `x-admin-key` tests, and CRUD operations).
- Audited UI/UX details (removed the developer-only `localhost:5000/api` footer badge from the sidebar for a cleaner presentation), caught runtime errors, wrote/formatted `README.md`, and managed GitHub commits and submissions.

---

## 10. Specific Tasks Completed with Code0 (5 Tasks)

1. **Mongoose Models & Zod 4 Validators (`Scholarship.js`, `SavedMatch.js`, `scholarshipValidator.js`)**
   - *How Code0 helped:* Generated the Mongoose 9 schemas (with deadline index, rules operator enum, and `SavedMatch` snapshot reference) plus Zod 4 create/update and student-profile evaluation schemas.
   - *Independently verified:* Confirmed all three modules load without connecting to MongoDB, finite numeric strings coerce properly, `0` stays valid, and blank strings (`""`) aren't converted to `0`.
   - *Final outcome:* Clean, validated data layer with all 16 rule-engine unit tests passing.

2. **Express Backend Layer, Admin Auth & Seed Script**
   - *How Code0 helped:* Implemented centralized error handling (`errorHandler.js`), `x-admin-key` write protection (`adminAuth.js` failing closed), CRUD/stats/match controllers and routes, `app.js` + `server.js` startup, and an idempotent seed script with 9 Indian scholarships covering all 5 rule operators (`lte`, `gte`, `eq`, `in`, `notIn`).
   - *Independently verified:* Confirmed `ruleEngine.js` and its tests remained untouched, ran `npm test --prefix server` (16/16 passed), verified `require('./server/src/app')` loaded cleanly, and ran `seed.js` against MongoDB.
   - *Final outcome:* Fully functional, protected REST API backed by 9 live MongoDB scholarship documents.

3. **Vite + React Frontend (`client/`)**
   - *How Code0 helped:* Scaffolded the Vite + React frontend (`package.json`, `index.html`, `vite.config.js`, `main.jsx`, `App.jsx`, `api.js`, `styles.css`) wired to the Express API with Overview KPIs/filters, Eligibility Matcher, Saved Matches, and an in-memory `x-admin-key` Admin Panel.
   - *Independently verified:* Caught and resolved a Windows `ENOENT` error when running `npm install --prefix client` by installing and building directly inside `client/` (0 vulnerabilities, clean Vite production build).
   - *Final outcome:* Responsive, styled multi-view frontend connected live to the Express/MongoDB backend.

4. **Runtime Bug Fix (`filteredScholarships` in `Dashboard`)**
   - *How Code0 helped:* After spotting a blank screen on `http://localhost:5173`, traced the browser DevTools error (`ReferenceError: filteredScholarships is not defined at Dashboard`) and had Code0 fix the missing variable reference in `client/src/App.jsx`.
   - *Independently verified:* Restarted both servers and confirmed the Overview dashboard rendered all 9 live MongoDB scholarships with zero console errors.
   - *Final outcome:* Stable Overview dashboard with working search, category filtering, and closing-soon toggle.

5. **Eligibility Matcher Form & Icon Refinements**
   - *How Code0 helped:* Renamed form fields (*Class 10 percentage* and *Undergraduate percentage (if applicable)*), synced validators/seed rules, marked core required fields with `*`, and replaced generic sparkle icons with compass/award scholarship symbols.
   - *Independently verified:* Rebuilt the frontend (`vite build`) cleanly and visually inspected the updated UI in the browser.
   - *Final outcome:* Clearer, more domain-accurate form UX reflected in the final screenshots.

---

## Testing & Known Limitations

- **Unit tests:** `npm test --prefix server` — **16/16 tests passing** for `ruleEngine.js`.
- **Manual verification:** Tested MongoDB Atlas seeding, live KPI aggregation, filtering, eligibility scoring, rule explanations, Saved Matches persistence across page refreshes, and `x-admin-key` rejection/acceptance on both local and deployed environments.
- **Known limitations:**
  - Admin write operations use a shared `x-admin-key` header enforced on the backend rather than role-based admin accounts.
  - Because the public read API (`GET /api/scholarships`) doesn't require auth, the Admin Panel accepts any key string in client state and validates it on the server when a write request (`POST`/`PUT`/`DELETE`) is submitted.
  - The Render free-tier backend spins down after inactivity, causing an initial cold-start delay of ~50 seconds.