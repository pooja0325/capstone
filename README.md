# 💊 MediMinder - Medicine Reminder App (MERN)

A full-stack Medicine Reminder application built with **MongoDB, Express, React and Node.js**.
Users register, log in, add their medicines with date and time, see today's medicines on a dashboard
with live reminder labels (**Due Now / Upcoming / Missed / Taken**) and mark medicines as taken.
Every user sees **only their own medicines**.

> For learning purposes only. Not a medical product - do not use for real treatment decisions.
> Use only sample medicine data (no real personal or health details).

## Features

**Must-have**
- Register, login, logout (JWT + bcrypt password hashing)
- Add, view, edit, delete medicines
- Mark a medicine as Taken (and undo)
- Dashboard showing today's medicines in time order
- Reminder labels: Due Now, Upcoming, Missed (+ Taken)
- Protected pages (dashboard only after login)

**Extra features**
- In-app "Time to take" banner + due count in the browser tab title
- Labels auto-refresh every minute (`useEffect` + `setInterval`)
- Daily progress bar, stat cards and "Next up (in 1h 20m)" countdown
- Filter chips on the dashboard (All / Due Now / Upcoming / Missed / Taken)
- "All Medicines" page: debounced search, date filter, label filter, grouped by date
- Repeat a medicine daily for up to 30 days in one go
- Quick-pick chips for dosage and notes, 12-hour time display
- Form validation on client and server, password strength meter, show/hide password
- Toast messages, dark / light theme, responsive layout
- Auto-logout when the JWT expires

**Reminder logic** (`client/src/utils/reminder.js`): a medicine is **Due Now** from its time until
30 minutes later (`GRACE_MINUTES`), **Upcoming** before that, and **Missed** after that if it is not marked Taken.

## Tech stack
- Client: React 18, React Router, Context API, Fetch API (async/await), Vite
- Server: Node.js, Express, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- Database: MongoDB Atlas

## Folder structure
```
medicine-reminder/
├── client/   (React app)
└── server/   (Express API)
```

## Setup

### 1. Server
```bash
cd server
npm install
cp .env.example .env      # then fill in the values
npm run dev               # http://localhost:5000
```
Environment variable names (`server/.env`):
```
PORT
MONGO_URI
JWT_SECRET
JWT_EXPIRES_IN
CLIENT_URL
```
Optional: `npm run seed` creates a test user with sample medicines.

### 2. Client
```bash
cd client
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```
Environment variable names (`client/.env`):
```
VITE_API_URL
```

### Test login
After `npm run seed`: **demo@example.com / demo123** (or simply register a new account).

## API endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Create account |
| POST | /api/auth/login | Public | Login, returns JWT |
| GET | /api/auth/me | Private | Current user |
| GET | /api/medicines?date=&status=&search= | Private | List own medicines |
| GET | /api/medicines/stats | Private | Total / taken / pending |
| GET | /api/medicines/:id | Private | Get one medicine |
| POST | /api/medicines | Private | Add (supports `repeatDays`) |
| PUT | /api/medicines/:id | Private | Edit |
| PATCH | /api/medicines/:id/status | Private | Mark Taken / Pending |
| DELETE | /api/medicines/:id | Private | Delete |

Private routes need the header `Authorization: Bearer <token>`.

## Deployment
- Database: MongoDB Atlas (free cluster) - allow network access and copy the connection string into `MONGO_URI`.
- Server: Render / Railway (root `server`, start command `npm start`, add the env variables above;
  set `CLIENT_URL` to the deployed client URL).
- Client: Netlify / Vercel (root `client`, build `npm run build`, output `dist`, set `VITE_API_URL`
  to `https://<your-server>/api`). `public/_redirects` is included for React Router on Netlify.

## Screenshots
Add 4-6 screenshots here: Login, Dashboard with reminder labels, Add Medicine, Edit Medicine.

## AI usage
See [AI_PROMPTS.md](AI_PROMPTS.md).
