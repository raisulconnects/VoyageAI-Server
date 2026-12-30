# VoyageAI - Backend

RESTful backend for the VoyageAI travel planning platform — built with **Node.js**, **Express**, **MongoDB/Mongoose**, and **Google Gemini AI**.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js ≥ 18 |
| Framework | Express 4 |
| Database | MongoDB via Mongoose 8 |
| Auth | JWT (HttpOnly cookies) |
| AI | Google Gemini (`@google/generative-ai`) |
| Security | helmet, cors, express-rate-limit |
| Validation | express-validator |

## Features

- JWT authentication with HttpOnly cookie-based sessions
- AI-powered trip itinerary generation via Google Gemini
- Multi-turn AI travel chat assistant
- Itinerary refinement — tweak plans via natural language
- Full CRUD for trips, plus saved trips
- Searchable, paginated destination catalogue
- Dashboard stats (global + per-user)
- Avatar/profile management
- Rate limiting, input validation, and security headers
- Model fallback — switches Gemini models when one is slow, overloaded or unavailable

## API Endpoints

### Auth (`/api/auth`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | No | Create account (sets cookie) |
| POST | `/login` | No | Log in (sets cookie) |
| POST | `/logout` | No | Clear auth cookie |
| GET | `/me` | Yes | Get current user |
| PATCH | `/profile` | Yes | Update name, email, bio, avatar |

### Users (`/api/users`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/me` | Yes | Get your profile |
| PUT | `/me` | Yes | Update your profile |

### AI (`/api/ai`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/plan` | Yes | Generate itinerary from trip details (1–30 days) |
| POST | `/refine` | Yes | Modify existing itinerary via instructions |
| POST | `/chat` | Yes | Multi-turn travel chat |

### Trips (`/api/trips`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Yes | List all trips (optional `?status=Planning`, `Upcoming` or `Completed`) |
| POST | `/` | Yes | Create trip |
| GET | `/saved` | Yes | List saved trips |
| GET | `/:id` | Yes | Get single trip |
| PUT | `/:id` | Yes | Update trip |
| DELETE | `/:id` | Yes | Delete trip |
| PATCH | `/:id/save` | Yes | Toggle saved status |

### Destinations (`/api/destinations`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | No | List destinations (`?search=&category=&page=&limit=`) |
| GET | `/:id` | No | Get single destination |

Destinations are read-only through the API. Add or change them in `src/scripts/seed.js`, then run `npm run seed`.

### Dashboard (`/api/dashboard`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/global` | No | Global stats (destinations, users, trips, ratings) |
| GET | `/stats` | Yes | Per-user dashboard data |

### Health
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | No | Server health check |

## Prerequisites

- **Node.js** ≥ 18
- **MongoDB** (Atlas or local instance)
- **Google Gemini API key** — get one at [ai.google.dev](https://ai.google.dev)

## Environment Variables

Create a `.env` file in the project root (see `.env.example`):

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `5000` | Server port. `.env.example` sets `5001`, which the client expects |
| `MONGO_URI` | **Yes** | — | MongoDB connection string |
| `JWT_SECRET` | **Yes** | — | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | No | `7d` | Token expiration duration |
| `GEMINI_API_KEY` | **Yes** | — | Google Gemini API key |
| `CLIENT_URL` | In production | `http://localhost:3000` | Frontend origin for CORS. Must match exactly, with no trailing slash |
| `NODE_ENV` | In production | `development` | Set to `production` when deployed, so login cookies work between the two sites |
| `TRUST_PROXY` | No | — | Set to `1` only if you host behind one proxy other than Vercel, so rate limits count each visitor |

## Getting Started

```bash
# Clone and install dependencies
git clone https://github.com/raisulconnects/VoyageAI-Server.git
cd VoyageAI-Server
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, and Gemini API key

# Seed the database with sample destinations
npm run seed

# Start dev server (with hot reload)
npm run dev
```

With the port from `.env.example`, the API runs at `http://localhost:5001`. Check it at [http://localhost:5001/api/health](http://localhost:5001/api/health).

Then start the [VoyageAI Client](https://github.com/raisulconnects/VoyageAI-Client). If MongoDB is down, the API answers with a 503 and reconnects on a later request.

No MongoDB yet? With Docker, run this and set `MONGO_URI=mongodb://localhost:27017/voyageai`:

```bash
docker run -d --name voyageai-mongo -p 27017:27017 mongo:7
```

## Project Structure

```
VoyageAI-Server/
├── server.js                 # Entry point, middleware, route mounting
├── vercel.json               # Vercel serverless config
├── src/
│   ├── config/
│   │   ├── db.js             # MongoDB connection (cached for serverless)
│   │   └── gemini.js         # Gemini AI client singleton
│   ├── controllers/          # Request handlers (thin, delegates to services)
│   ├── services/             # Business logic (AI prompts, CRUD, auth)
│   ├── models/               # Mongoose schemas (Trip, User, Destination)
│   ├── routes/               # Express routers with validation
│   ├── middleware/
│   │   ├── auth.js           # JWT verification (cookie or Bearer header)
│   │   ├── errorHandler.js   # Global error handler
│   │   └── validate.js       # express-validator middleware
│   ├── scripts/
│   │   └── seed.js           # Sample destinations
│   └── utils/
│       ├── ApiError.js       # Custom error classes
│       └── ApiResponse.js    # Response helpers
└── .env.example
```

## Authentication

VoyageAI uses **HttpOnly cookies** for session management:

1. **Login / Register** — the backend sets a `token` cookie with the JWT
2. **Verify** — the `verifyToken` middleware reads the cookie (or `Authorization: Bearer` header as fallback)
3. **Logout** — clears the cookie server-side

Everything requires authentication except register, login, logout, the health check, global stats and the destination routes.

## Rate Limits

Over 15 minutes:

- All routes except the health check: 600 requests per IP address
- Login and register together: 20 requests per IP address
- `/api/ai/*`: 30 requests per user
- Profile updates: 20 requests per user

Counts are kept in memory, so on Vercel each running copy of the server counts separately. Exact limits would need a shared store such as Redis.

Counting per visitor on Vercel relies on the `VERCEL` variable. Newer projects have it by default; on older ones, turn on "system environment variables" in the project settings.

## AI Model Fallback

Each Gemini model gets a time limit. If one is too slow, overloaded, retired or returns a broken plan, the server tries the next:

1. `gemini-3.5-flash-lite` (18 seconds)
2. `gemini-2.5-flash-lite` (12 seconds)
3. `gemini-3.6-flash` (whatever is left of 58 seconds in total)

A bad request or a rejected API key (400, 401 or 403) stops straight away. If every model fails, the API returns a 503 with a friendly message.

The list is at the top of `src/services/ai.service.js`. Google retires models, so check its [deprecations page](https://ai.google.dev/gemini-api/docs/deprecations) now and then.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (hot reload) |
| `npm start` | Start for production |
| `npm run seed` | Seed database with sample destinations |

## Deployment

VoyageAI is designed to deploy on **Vercel** as a serverless function. A `vercel.json` is included.

1. Push to a GitHub repo and import into Vercel
2. Set all environment variables in the Vercel dashboard
3. Deploy — Vercel auto-detects `@vercel/node`

### Vercel Environment Variables

```
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=<run: openssl rand -base64 32>
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=https://your-frontend.vercel.app
NODE_ENV=production
```

## Related

- **Web client:** [VoyageAI Client](https://github.com/raisulconnects/VoyageAI-Client)

## License

ISC
