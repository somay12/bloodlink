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

- `PORT` - API port (default `5000`)
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - secret for signing JWTs
- `CLIENT_URL` - allowed CORS origin (default `http://localhost:5173`)
- `ANTHROPIC_API_KEY` - API key for AI features

Run the API:

```bash
npm run dev
```

The server starts on `http://localhost:5000`. Health check: `GET /api/health`.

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
