# School Website – Build Plan + Progress

Combined document: delivery plan (phases) plus what’s done so far.

## Progress to Date
- npm initialized; entry point set to `backend/server.js`; scripts: `start` (node), `dev` (nodemon), `seed` (demo data).
- Dependencies installed:
  - Runtime: express, mongoose, bcrypt, jsonwebtoken, multer, cors, helmet, express-rate-limit, morgan, validator, dotenv.
  - Dev: nodemon.
- Directory scaffold created:
  - backend: config, models, routes, middleware, uploads/{notices,results,gallery}, scripts
  - frontend: public/{css,js}, admin/{css,js}
- DB connection helper added: `backend/config/database.js` with `connectDB` requiring `MONGO_URI` and connecting via mongoose.
- Server bootstrap added: `backend/server.js` with Express, security middleware, rate limit on auth path, uploads static, health check, and routes wired.
- Models created: `Admin`, `Notice`, `Result`, `Faculty`, `Event`, `Gallery` under `backend/models/`.
- Auth middleware added: `backend/middleware/authMiddleware.js` for JWT verification.
- Routes added: auth, notices, results, faculty, events, gallery (public GET + protected CRUD where applicable).
- Upload middleware added: `backend/middleware/upload.js` with PDF/image filters and size limits; wired into notices/results/events/gallery routes.
- Input validation + async handler added for routes.
- **Professional frontend design completed:**
  - Modern CSS with gradients, animations, responsive design
  - Enhanced public pages (index, about, academics, faculty, notices, results, events, gallery, contact) with hero sections
  - Professional admin panel styling
  - Improved JavaScript rendering with better card layouts
  - Demo data seeder script added
- Frontend scaffold added:
  - Public pages: `index.html`, `notices.html`, `results.html`, `faculty.html`, `events.html` plus shared `css/style.css` and `js/main.js` that fetch from the API.
  - Admin login page: `frontend/admin/login.html` with `css/admin.css` and `js/admin.js` handling login and token storage.
- Pending: more admin pages (dashboard/manage forms), richer public content, and optional tests.

## Delivery Plan (Phases)
### Phase 0 – Prep
- Install stack: Node.js (LTS), MongoDB (local or Atlas), Git.
- Create repo root `school-website/` matching the provided structure.
- Add `.env` (not committed): `MONGO_URI=...`, `JWT_SECRET=...`, `PORT=5000`.
- Initialize project: `npm init -y`.

### Phase 1 – Backend Foundation
- Install deps: `npm i express mongoose bcrypt jsonwebtoken multer cors helmet express-rate-limit morgan validator dotenv`.
- Dev deps: `npm i -D nodemon`.
- Create `backend/config/database.js` to connect to MongoDB using `MONGO_URI`.
- Set up `backend/server.js` with Express, JSON body parsing, CORS, Helmet, rate limiter, and static serving of `uploads/`.

### Phase 2 – Data Models (Mongo/Mongoose)
- Implement schemas in `backend/models/` based on `PROJECT_SPEC.md`:
  - `Admin`, `Notice`, `Result`, `Faculty`, `Event`, `Gallery`.

### Phase 3 – Auth & Middleware
- Create `middleware/authMiddleware.js` to verify JWT and attach admin info.
- Add input validation middleware (basic schema checks).
- Add role guard stub (super-admin/admin) for future expansion.

### Phase 4 – Routes & Controllers
- `routes/auth.js`: login (issue JWT), logout placeholder, verify.
- `routes/notices.js`: public GET all/by id; protected POST/PUT/DELETE; toggle `isActive`.
- `routes/results.js`: public GET; protected POST/PUT/DELETE.
- `routes/faculty.js`: public GET (optional department sort); protected CRUD.
- `routes/events.js`: public GET (filter upcoming/past); protected CRUD.
- `routes/gallery.js`: public GET; protected POST/DELETE.
- Wire all routes in `server.js` under `/api/...`.

### Phase 5 – File Uploads
- Configure `multer` storage per type (`uploads/notices`, `results`, `gallery`) with PDF/JPG/PNG filters and size limits.
- Serve uploads statically via Express.
- Routes accept optional files (notice/result PDF, gallery/event images).

### Phase 6 – Security Hardening
- Bcrypt hashing; min 8 chars.
- Helmet + CORS (restrict to your domains); rate limiter on auth routes.
- Sanitize inputs; reject unexpected fields; validate ObjectIds.
- Never log secrets; use strong JWT secret.

### Phase 7 – Admin Bootstrapping
- One-time script/route to create the first super-admin (env-guarded).
- Store passwords hashed; never seed plain text.

### Phase 8 – Frontend: Public Site (`frontend/public/`)
- Pages: `index`, `about`, `academics`, `faculty`, `notices`, `results`, `contact`.
- `js/main.js` fetches `/api/notices`, `/api/results`, `/api/faculty`, `/api/events`, `/api/gallery` and renders cards/tables.
- Mobile-first, accessible styling in `css/style.css`.

### Phase 9 – Frontend: Admin Panel (`frontend/admin/`)
- Pages: `login`, `dashboard`, `add/manage` for notices/results/faculty/events, `gallery`.
- `js/admin.js`: login, store JWT, attach `Authorization: Bearer <token>` to protected requests, handle forms, list/edit/delete, handle 401 by clearing token/redirecting.

### Phase 10 – Testing & QA
- Manual checks: auth flow, CRUD, uploads, access control.
- Optional smoke tests: supertest for key routes.
- Validate forms client- and server-side.

### Phase 11 – Deployment
- Use MongoDB Atlas.
- Backend: Render/Railway/Fly.io or VPS (NGINX + PM2).
- Frontend: static hosting (Vercel/Netlify/S3+CloudFront) pointed at API URL.
- Set env vars; enable HTTPS; set CORS to your domains.
- Add backups/monitoring.

### Phase 12 – Content & Launch
- Enter real data (notices, results PDFs, faculty photos, events, gallery).
- Optimize images (WebP where possible); set `isActive` flags.
- Add metadata/SEO basics.
- Verify contact forms (or mailto/WhatsApp fallback).

### Community & Engagement (non-commercial)
- Alumni involvement; parent engagement via calendars/notices/feedback.
- Donation transparency if ever used (voluntary, clearly labeled).

### Phase 13 – Maintenance
- Schedule MongoDB backups.
- Keep dependencies updated; rotate JWT secret if compromised.
- Add privacy-friendly analytics; log admin actions for accountability.

