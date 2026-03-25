# MOMents

MOMents is a community platform for mothers (forum, blogs, groups, tracker).

This repository is a monorepo containing two main apps:

- `backend/` — Express + Mongoose API, Socket.IO for realtime groups
- `frontend/` — React (Vite) + MUI web client

This README covers how to run the app locally and how the new floating ChatGPT-powered chatbot is integrated.

--

## Prerequisites

- Node.js (v18+ recommended)
- npm
- MongoDB running locally (or provide `MONGODB_URI`)

## Quick start

1. Install dependencies

	Backend:

	```bash
	cd backend
	npm install
	```

	Frontend:

	```bash
	cd ../frontend
	npm install
	```

2. Configure environment variables

	Backend environment file: `backend/.env`

	Minimal example:

	```env
	NODE_ENV=development
	PORT=5001
	MONGODB_URI=mongodb://localhost:27017/HerCircle
	JWT_SECRET=your_jwt_secret
	OPENAI_API_KEY=sk-...    # (YOUR ChatGPT / OpenAI key)
	```

	Frontend environment file: `frontend/.env`

	```env
	VITE_API_BASE_URL=http://localhost:5001/api
	```

	Note: If you prefer port `5000` for the backend, update both `backend/.env` and `frontend/.env`. On macOS some system services (AirPlay Receiver / Control Center) may reserve port 5000 — if port 5000 is in use, either free that port in System Settings or use a different port such as `5001`.

3. Start servers

	Backend (from `/backend`):

	```bash
	npm run dev
	```

	Frontend (from `/frontend`):

	```bash
	npm run dev -- --host
	```

	By default the frontend will start on a Vite port (3000 or next available) and proxy API calls to `VITE_API_BASE_URL`.

--

## Chatbot (floating assistant)

What I added:

- Backend streaming endpoint: `POST /api/chat/stream` implemented at `backend/routes/chat.js`. This proxies chat messages to the OpenAI API and streams responses back as Server-Sent Events (SSE).
- Frontend floating widget component: `frontend/src/components/common/Chatbot.jsx`. The component opens as a floating modal and streams partial assistant outputs to the UI for a real-time typing effect.
- App integration: `frontend/src/App.jsx` — the `Chatbot` component is mounted globally so it floats on every page.

How to enable the chatbot:

1. Add your OpenAI API key to `backend/.env` as `OPENAI_API_KEY`.
2. Restart the backend so the environment variable is loaded.

Security note: Keep your OpenAI key secret. Do NOT commit `.env` with real keys to source control. Consider using a secret manager for production.

Example usage (test with curl):

```bash
curl -N -X POST \
  -H "Content-Type: application/json" \
  --data '{"messages":[{"role":"user","content":"hi"}]}' \
  http://localhost:5001/api/chat/stream
```

You should receive streaming data events from the backend when the assistant responds.

--

## Troubleshooting

- If backend fails with `EADDRINUSE`, check which process is listening on the port:

  ```bash
  lsof -nP -iTCP:5000 -sTCP:LISTEN
  # or for 5001
  lsof -nP -iTCP:5001 -sTCP:LISTEN
  ```

- If you see macOS `ControlCenter` / `AirPlayReceiver` occupying port 5000, disable AirPlay Receiver in System Settings or choose port 5001.

--

## Files of interest

- `backend/routes/chat.js` — chat streaming route
- `frontend/src/components/common/Chatbot.jsx` — floating widget implementation
- `frontend/src/App.jsx` — where `Chatbot` is mounted

--

If you want, I can:

- Add a small admin UI to toggle the assistant on/off
- Add configurable personality presets (system prompt) in the admin panel
- Wire authentication so chat history is saved to user profiles

Tell me which of those you'd prefer next.

---
MIT-style project README (minimal).
