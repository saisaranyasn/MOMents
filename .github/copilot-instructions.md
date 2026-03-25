# MOMents Copilot Instructions

## Project Overview
- Monorepo with:
  - `backend/`: Express + Mongoose + JWT + Socket.IO API
  - `frontend/`: React (Vite) + MUI app
- App domain: community/forum, blogs, groups chat, baby/pregnancy tracker, profile, admin dashboard.

## Backend Conventions
- Entry point: `backend/server.js`.
- Route prefixes:
  - `/api/auth`, `/api/users`, `/api/posts`, `/api/blogs`, `/api/groups`, `/api/tracker`, `/api/admin`.
- Auth middleware: `backend/middleware/auth.js`.
  - Reads `Authorization: Bearer <token>` and sets `req.user.userId`.
- Models are in `backend/models/*.js` and use Mongoose schemas.
- Keep route handlers in CommonJS style (`require` / `module.exports`) and preserve existing response shape when modifying endpoints.
- Use existing pattern for errors:
  - `400` for validation/user input
  - `401` for auth failures
  - `403` for permission failures
  - `404` for missing resources
  - `500` for server errors

## Frontend Conventions
- Entry point: `frontend/src/main.jsx`, app shell and routing in `frontend/src/App.jsx`.
- Authentication state is managed in `frontend/src/context/AuthContext.jsx`.
  - Axios defaults are configured there (`baseURL = http://localhost:5000`).
- Routing uses `react-router-dom` with protected pages via `ProtectedRoute`/`AdminRoute` in `App.jsx`.
- UI stack is MUI; use existing MUI components/theme rather than introducing different UI systems.
- Keep existing JSX style and file organization:
  - Reusable UI in `frontend/src/components/*`
  - Page-level containers in `frontend/src/pages/*`

## Data & Auth Notes
- Token is stored in `localStorage` key `token` and sent via `Authorization` header.
- User id shape varies (`user.id` and `user._id` both appear across pages); preserve compatibility when touching membership/like logic.
- Do not change API field names unless corresponding frontend/backend updates are done together.

## Real-time Chat Notes
- Socket.IO is initialized in backend server and used for group messaging.
- Group chat REST endpoints are still primary source for persistence (`/api/groups/:id/messages`).
- Any chat changes should preserve both WebSocket emit behavior and REST behavior.

## Change Guidelines
- Make targeted edits only; avoid broad refactors unless explicitly requested.
- Preserve current dependency choices (Express/Mongoose/React/MUI/Axios/Vite).
- Follow existing naming and formatting patterns in each touched file.
- When changing auth/profile/admin flows, verify both backend route contract and frontend caller expectations.

## Run & Dev Commands
- Backend:
  - `cd backend && npm install`
  - `npm run dev` (or `npm start`)
- Frontend:
  - `cd frontend && npm install`
  - `npm run dev`

## Environment Expectations
- Backend expects:
  - `MONGODB_URI` (defaults to local MongoDB if missing)
  - `JWT_SECRET` (fallback exists but environment value is preferred)
  - `PORT` (defaults to `5000`)
  - `CLIENT_URL` (used for Socket.IO CORS)
- Frontend dev server defaults to Vite port (typically `5173`), while API calls target backend on `5000`.
