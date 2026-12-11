# TaskFlow API

![CI](https://github.com/Diptanshu7273/taskflow-api/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/express-5.x-000000?logo=express)
![MongoDB](https://img.shields.io/badge/mongodb-mongoose-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

A **production-ready REST API** built with **Node.js, Express 5 and MongoDB**: JWT authentication, role-based access control, request validation, pagination/filtering/search, interactive Swagger docs, automated tests, Docker and CI.

> Built as a reference implementation of how I structure backend projects for clients.

**🔗 Live demo: [taskflow-api-oq1w.onrender.com](https://taskflow-api-oq1w.onrender.com)** · log in with `demo@example.com` / `Demo1234`, then click **Authorize** in Swagger.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Diptanshu7273/taskflow-api)

---

## ✨ Features

| Area | What's included |
|---|---|
| **Auth** | Register / login with **JWT**, bcrypt password hashing, `GET /me` |
| **Authorization** | Role-based access (`user` / `admin`), users can only access their own data |
| **CRUD** | Full Create / Read / Update / Delete for tasks |
| **Querying** | Pagination, filtering (status, priority, tag), sorting, **full-text search** |
| **Analytics** | Aggregation endpoint: task counts grouped by status |
| **Validation** | **Zod** schemas with clear, field-level error messages |
| **Security** | Helmet, CORS, rate limiting (stricter on auth routes), body-size limits, no password leakage |
| **Errors** | Centralized error handler with a consistent JSON error format |
| **Docs** | **OpenAPI 3 / Swagger UI** at `/api-docs` |
| **Testing** | 29 integration & unit tests (Vitest + Supertest + in-memory MongoDB) |
| **DevOps** | Dockerfile, docker-compose, Render blueprint, GitHub Actions CI, graceful shutdown, health check |

## 🧱 Tech Stack

Node.js · Express 5 · MongoDB · Mongoose · JWT · bcrypt · Zod · Swagger UI · Vitest · Supertest · Docker · GitHub Actions

## 📁 Project Structure

```
src/
├── app.js               # Express app (middleware, routes, error handling)
├── server.js            # Entry point: DB connection + graceful shutdown
├── config/              # Environment & database config
├── controllers/         # Request handlers (business logic)
├── docs/openapi.js      # OpenAPI 3 specification
├── middleware/          # auth, validation, error handling
├── models/              # Mongoose schemas
├── routes/              # Route definitions
├── utils/               # ApiError, pagination, seed script
└── validators/          # Zod request schemas
tests/                   # Integration tests
```

## 🚀 Getting Started

### Option 1: Docker (recommended)

```bash
docker compose up --build
```

API → http://localhost:3000 · Docs → http://localhost:3000/api-docs

### Option 2: Local

Requires Node.js 20+ and a MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas)).

```bash
git clone https://github.com/Diptanshu7273/taskflow-api.git
cd taskflow-api
npm install
cp .env.example .env     # then edit MONGO_URI and JWT_SECRET
npm run seed             # optional: demo users + tasks
npm run dev
```

Demo accounts after seeding: `admin@example.com / Admin1234` and `demo@example.com / Demo1234`.

### Option 3: Deploy to Render (free)

1. Create a free **M0 cluster** on [MongoDB Atlas](https://www.mongodb.com/atlas). Under *Network Access* allow `0.0.0.0/0`, then copy the connection string and add a database name, e.g. `...mongodb.net/taskflow?retryWrites=true&w=majority`.
2. Click **Deploy to Render** above (or *New → Blueprint* and pick this repo). Render reads [`render.yaml`](render.yaml).
3. Paste the Atlas string into `MONGO_URI`. `JWT_SECRET` is generated for you. `ADMIN_PASSWORD` is optional.
4. On first boot an empty database is filled with demo data (`SEED_DEMO=true`).

> The live demo runs on Render's free plan, which sleeps after 15 minutes idle, so the first request after that takes about 30–50 seconds.

### Run tests

```bash
npm test     # spins up an in-memory MongoDB, no setup needed
npm run lint
```

## 📖 API Reference

Base URL: `/api/v1` · Full interactive docs at **`/api-docs`**

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/health` | – | Service & DB health |
| POST | `/auth/register` | – | Create an account |
| POST | `/auth/login` | – | Get a JWT |
| GET | `/auth/me` | 🔒 | Current user |
| GET | `/tasks` | 🔒 | List tasks (paginate, filter, sort, search) |
| POST | `/tasks` | 🔒 | Create a task |
| GET | `/tasks/stats` | 🔒 | Counts by status |
| GET | `/tasks/:id` | 🔒 | Get one task |
| PATCH | `/tasks/:id` | 🔒 | Update a task |
| DELETE | `/tasks/:id` | 🔒 | Delete a task |
| GET | `/users` | 🔒 admin | List all users |

### Example

```bash
# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"Demo1234"}'

# List high-priority tasks, newest first
curl "http://localhost:3000/api/v1/tasks?priority=high&sort=-createdAt&page=1&limit=10" \
  -H "Authorization: Bearer <token>"
```

**Success response**
```json
{
  "success": true,
  "data": [{ "_id": "...", "title": "Set up CI pipeline", "status": "todo", "priority": "high" }],
  "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```

**Error response** (consistent across the API)
```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "details": [{ "field": "email", "message": "Invalid email address" }]
  }
}
```

## ⚙️ Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/taskflow` | MongoDB connection string |
| `JWT_SECRET` | dev-only value | **Required in production** |
| `JWT_EXPIRES_IN` | `1d` | Token lifetime |
| `CORS_ORIGIN` | `*` | Allowed origin(s) |
| `SEED_DEMO` | `false` | Insert demo data on boot if the database is empty |
| `ADMIN_PASSWORD` | – | If set, demo seeding also creates `admin@example.com` |

---

## 💼 Hire Me

Need a custom REST API, backend for your web/mobile app, third-party integration (Stripe, Twilio, OpenAI…), or a fix for an existing Node.js project? **[Contact me on Fiverr](https://www.fiverr.com/)**. I deliver clean, documented, tested code like this repo.

## 📄 License

MIT
