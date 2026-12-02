# PRD: Krishi Mandi – Price Prediction & Crop Suggestion Platform

**Type:** College project | **Stack:** Next.js (App Router) + React + MongoDB Atlas | **Focus:** Frontend polish, beginner-friendly backend

---

## 1. Overview
Krishi Mandi is a farmer-focused web platform. A farmer enters their location, crop, soil type, season and land size. The platform shows current mandi prices, historical price trends, nearby markets, and AI-generated insights on which crop to grow and when to sell.

## 2. Goals
- Give farmers simple, clear price information in one place.
- Suggest suitable crops based on soil, season and location.
- Suggest a good selling window based on past price trends.
- Deliver a visually striking UI with 3D / motion animation (not a generic "AI website" look).
- Keep backend code simple enough for a college team to explain in a viva.

## 3. Non-Goals
- No payments, no marketplace/buying-selling transactions.
- No complex ML training pipelines.
- No native mobile app (responsive web only).

## 4. Target Users
- Small and medium farmers (primary)
- Agri students / evaluators (demo audience)

## 5. Core Features
| # | Feature | Description |
|---|---------|-------------|
| 1 | Auth | Signup, login, logout with email + password (JWT in httpOnly cookie) |
| 2 | Farm Input Form | State, district, crop, soil type, season, land area (acres) |
| 3 | Current Mandi Prices | Min / max / modal price for the selected crop in the selected area |
| 4 | Historical Trends | Line chart of 30 / 90 / 180 day prices |
| 5 | Nearby Markets | List/cards of mandis in the same district/state, sorted by best price |
| 6 | AI Crop Suggestion | Top 3 crops for given soil + season + location with reasons and estimated profit |
| 7 | Selling Period Insight | Best month/weeks to sell, using trend + simple forecast |
| 8 | Saved Searches | Logged-in users can see their past searches |

## 6. Pages (5 + auth)
1. **Landing (`/`)** – hero with 3D element, features, how it works, CTA
2. **Auth (`/auth`)** – login/signup tabs on one page
3. **Dashboard (`/dashboard`)** – farm input form + current price cards + quick stats
4. **Price Trends & Markets (`/trends`)** – charts, forecast line, nearby markets list/map
5. **AI Insights (`/insights`)** – crop suggestions, sell-time advice, estimated profit
6. *(Optional)* **History (`/history`)** – saved searches

## 7. Tech Stack
- **Framework:** Next.js 14+ (App Router). React is used for all UI; backend lives in Route Handlers under `app/api`.
- **Styling:** Tailwind CSS
- **UI libraries:** shadcn/ui (base), Magic UI / Aceternity UI / React Bits (animated components)
- **Animation:** Framer Motion; React Three Fiber + drei for one 3D hero scene; CSS 3D tilt cards
- **Charts:** Recharts
- **Database:** MongoDB Atlas (free M0) with Mongoose
- **Auth:** bcryptjs + jsonwebtoken (httpOnly cookie)
- **AI:** Google Gemini API (free tier) for text insights, with a rule-based fallback
- **Deploy:** Vercel (app) + MongoDB Atlas (DB)

### Why MongoDB
One connection string, no migrations, flexible JSON-like documents, free Atlas tier, and works smoothly on Vercel. Good fit for a college project with quick iteration.

## 8. Data Sources
- **Mandi prices:** Government Open Data (data.gov.in, AGMARKNET daily commodity prices API, needs a free API key).
- **Fallback:** a `seed/prices.json` file with sample data so the demo never breaks if the API is slow or down.
- **Crop knowledge:** a static `data/crops.json` (crop → suitable soils, seasons, duration, approx. cost/acre, approx. yield/acre).

## 9. Data Model (MongoDB)
**User**
- name, email (unique), passwordHash, createdAt

**Search**
- userId, state, district, crop, soilType, season, landAcres, createdAt

**PriceRecord** (cached/seeded)
- crop, state, district, market, date, minPrice, maxPrice, modalPrice

**CropInfo** (or static JSON)
- crop, soils[], seasons[], durationDays, costPerAcre, yieldPerAcre

## 10. API Endpoints (Next.js Route Handlers)
| Method | Route | Purpose |
|--------|-------|---------|
| POST | `/api/auth/signup` | Create user |
| POST | `/api/auth/login` | Verify, set cookie |
| POST | `/api/auth/logout` | Clear cookie |
| GET | `/api/auth/me` | Current user |
| GET | `/api/prices/current` | `?crop&state&district` → latest prices |
| GET | `/api/prices/history` | `?crop&state&district&days` → series |
| GET | `/api/markets/nearby` | `?crop&state&district` → markets sorted by price |
| POST | `/api/insights/crops` | Body: soil, season, location, land → crop suggestions |
| POST | `/api/insights/selling` | Body: crop, location → best sell window |
| GET/POST | `/api/searches` | List / save searches |

## 11. Prediction & AI Logic (keep simple)
- **Price forecast:** 7-day / 30-day moving average + simple linear regression on past prices (plain JS, no ML library).
- **Best selling period:** compare average price per month over past years; highlight the highest months; combine with the recent trend (rising / falling).
- **Crop suggestion:** filter `crops.json` by soil + season, rank by estimated profit = (yield × current price) − cost, then ask Gemini to write a short farmer-friendly explanation.
- **Fallback:** if the AI call fails, return the rule-based explanation text.

## 12. UI / UX Requirements
- Distinctive, premium agri-tech look: earthy greens, warm gold/harvest accents, deep dark mode option. Avoid generic purple-gradient "AI" styling.
- Large readable typography, simple language, icons for crops. Optional Hindi/Punjabi label toggle (nice-to-have).
- Mobile-first and responsive.
- Loading skeletons, empty states, and friendly error messages.
- **3D / motion:**
  - Landing hero: 3D floating element (React Three Fiber, e.g. wheat/grain, globe, or coin + leaf)
  - 3D tilt hover on price/crop cards
  - Scroll-reveal sections, animated number counters, animated chart draw-in
  - Smooth page transitions
- Keep animations performant: lazy-load 3D scene, respect `prefers-reduced-motion`.

## 13. Folder Structure
```
krishi-mandi/
├─ app/
│  ├─ page.jsx              # Landing
│  ├─ auth/page.jsx
│  ├─ dashboard/page.jsx
│  ├─ trends/page.jsx
│  ├─ insights/page.jsx
│  └─ api/ (auth, prices, markets, insights, searches)
├─ components/ (ui, three, charts, cards)
├─ lib/ (db.js, auth.js, forecast.js, ai.js)
├─ models/ (User.js, Search.js, PriceRecord.js)
├─ data/ (crops.json, locations.json, seed prices)
└─ middleware.js            # protect dashboard routes
```

## 14. Security & Basics
- Hash passwords with bcrypt; never store plain text.
- JWT in httpOnly cookie; protect private routes via middleware.
- Validate inputs on every API route; keep API keys in `.env.local`.

## 15. Milestones
1. Design pages in Stitch, finalize look (Day 1–2)
2. Project setup, Tailwind, shadcn, layout, landing page (Day 3–4)
3. Auth + MongoDB connection (Day 5)
4. Dashboard + price APIs (Day 6–7)
5. Trends page + charts + nearby markets (Day 8–9)
6. AI insights page (Day 10)
7. 3D/animation polish, responsive fixes (Day 11–12)
8. Deploy, test, prepare demo & report (Day 13–14)

## 16. Success Criteria
- A user can sign up, enter farm details, and see prices, trends, nearby markets and insights end to end.
- UI feels polished with visible 3D/motion on the landing page and cards.
- App is deployed on a public URL and runs without errors during demo.

## 17. Risks
| Risk | Mitigation |
|------|-----------|
| Government API slow/down | Seed data fallback + cache in MongoDB |
| 3D scene slow on weak devices | Lazy load, simple geometry, reduced-motion fallback |
| AI API quota/limits | Rule-based fallback text |
| Scope creep | Stick to 5 pages; optional items only if time remains |
