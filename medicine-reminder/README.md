# Medicine Reminder (MERN)
A learning project to add medicines, see today's doses and mark them as taken. Not a medical product.

## Features
Register, login, logout; add, view, edit, delete; mark as Taken; today's medicines in time order; Due Now, Upcoming and Missed labels; protected pages; each user sees only their own data.

Reminder rule: a pending dose is Upcoming before its time, Due Now for 60 minutes from its time (same day), then Missed. Labels refresh every minute.

## Technologies
MongoDB Atlas, Mongoose, Express, React (Vite), React Router, Node.js, JWT, bcryptjs, cors, dotenv.

## Setup (Node 20 or newer)
1. In `server`: copy `.env.example` to `.env`, fill it, then `npm install` and `npm run dev`.
2. In `client`: copy `.env.example` to `.env`, then `npm install` and `npm run dev`.
3. Open http://localhost:5173

Environment variables: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (server), `VITE_API_URL` (client).

## API endpoints
| Method | Endpoint | Body / note |
|---|---|---|
| POST | /api/auth/register | name, email, password |
| POST | /api/auth/login | email, password |
| GET | /api/medicines | list own |
| POST | /api/medicines | name, dosage, date, time, notes |
| GET | /api/medicines/:id | one |
| PUT | /api/medicines/:id | any medicine field |
| DELETE | /api/medicines/:id | remove |

In Postman, send `Authorization: Bearer <token>` on all medicine routes.

## Test login
Register this on your deployed app: test@example.com / test1234 (sample data only).

## Deployment (Render)
- Backend: Web Service, root `server`, build `npm install`, start `npm start`, add the server variables.
- Frontend: Static Site, root `client`, build `npm install && npm run build`, publish `dist`, set `VITE_API_URL` to `<backend URL>/api`. Add a rewrite `/*` to `/index.html`.
- Set `CLIENT_URL` to the frontend URL (no trailing slash). In Atlas, allow the host under Network Access.

## AI usage
Fill in after you run and check the app.

| Prompt | What I checked, changed or corrected |
|---|---|
| Build a MERN medicine reminder app from this requirement document | |
| (your debugging prompt) | |
| (your README or testing prompt) | |
