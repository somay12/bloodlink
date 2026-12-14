# BloodLink

BloodLink is a MERN blood donation platform (React + Vite client, Node/Express/MongoDB server).

## Project structure

```text
blood-donation-web/
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable UI (layout, etc.)
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Route-level pages
│   │   ├── services/       # Axios instance and API modules
│   │   ├── store/          # Client state placeholders
│   │   ├── utils/          # Helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/                 # Express + Mongoose API
│   ├── src/
│   │   ├── config/         # DB connection
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Error handling, etc.
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # Express routes
│   │   ├── utils/          # Helpers
│   │   └── index.js        # App entry
│   ├── .env.example
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js 18+ (20+ recommended)
- npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

### 1. Server

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` with your values:

- `PORT` - API port (default `5001`)
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - secret for signing JWTs
- `CLIENT_URL` - allowed CORS origin (default `http://localhost:5173`)
- `AI_PROVIDER` - assistant provider: `gemini` (default) or `anthropic`
- `GEMINI_API_KEY` - server-only Google Gemini API key
- `GEMINI_MODEL` - Gemini model name; check the model picker in [Google AI Studio](https://aistudio.google.com/) or the [Gemini API models list](https://ai.google.dev/gemini-api/docs/models) for currently available models and free-tier availability
- `ANTHROPIC_API_KEY` - server-only Anthropic API key when `AI_PROVIDER=anthropic`
- `ANTHROPIC_MODEL` - Anthropic model name (used when `AI_PROVIDER=anthropic`)

For Gemini, set `AI_PROVIDER=gemini` and provide `GEMINI_API_KEY` plus the model name in
`GEMINI_MODEL`. To use Anthropic instead, set `AI_PROVIDER=anthropic` and configure
`ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL`. Provider keys must remain in `server/.env`;
never put them in the client environment.

Run the API:

```bash
npm run dev
```

The server starts on `http://localhost:5001`. Health check: `GET /api/health`.
The public assistant endpoint is `POST /api/assistant/chat`; it returns `503` with a
friendly message when the selected provider is not configured. Gemini requests use a
20-second timeout, and the endpoint response remains `{ "reply": "..." }`.

### 2. Client

```bash
cd client
npm install
cp .env.example .env
```

Edit `client/.env` if your API URL differs (`VITE_API_URL`).

Run the client:

```bash
npm run dev
```

The app runs on `http://localhost:5173`.

## API notes

- Base URL: `http://localhost:5000/api`
- CORS is restricted to `CLIENT_URL`.
- Rate limiting is applied to `/api` routes.
- Central error handling returns JSON: `{ success: false, message }`.
- The client Axios instance (`client/src/services/api.js`) attaches a `Bearer` token from `localStorage` (`bloodlink_token`) and clears it on `401` responses.

## Scripts

| Location | Command | Description |
|---|---|---|
| `server` | `npm run dev` | Start API with Node watch mode |
| `server` | `npm start` | Start API |
| `client` | `npm run dev` | Start Vite dev server |
| `client` | `npm run build` | Production build |
| `client` | `npm run preview` | Preview production build |
