# JSON REST API Server (PostgreSQL + Migrations + Validation)

A beginner-friendly Node.js and Express.js REST API server backed by **PostgreSQL**, featuring **database migrations** (`node-pg-migrate`), **parameterized SQL queries** (`pg`), an **idempotent seed script**, **Zod schema validation**, and **centralized error handling**.

## Technologies Used

- **Node.js** — JavaScript runtime
- **Express.js** — Web framework for routing and middleware
- **PostgreSQL** — Relational database
- **pg (`node-postgres`)** — PostgreSQL client and connection pool
- **node-pg-migrate** — SQL/JS database migration runner
- **Zod** — Request-body schema validation
- **dotenv** — Environment variable loader

## Project Structure

```text
json-rest-api-server/
├── migrations/
│   └── 1700000000001_create-users-and-products.js
├── scripts/
│   └── seed.js
├── db/
│   └── pool.js
├── middleware/
│   ├── errorHandler.js
│   └── validate.js
├── schemas/
│   └── validationSchemas.js
├── routes/
│   ├── usersRoutes.js
│   └── productsRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Installation

1. Install dependencies:

```bash
npm install
```

## PostgreSQL Setup

1. Install **PostgreSQL** locally (for example, on Windows using `winget install PostgreSQL.PostgreSQL.17` or the official PostgreSQL installer) and make sure the PostgreSQL service is running on port `5432`.
2. Create a database named `json_api_db`:

```sql
CREATE DATABASE json_api_db;
```

## Environment Variable Configuration

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

2. Update `.env` with your PostgreSQL credentials:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgres://postgres:your_password@localhost:5432/json_api_db
```

> **Note:** `.env` is listed in `.gitignore` and must never be committed to GitHub.

## Running Migrations

Create the `users` and `products` tables in PostgreSQL:

```bash
npm run migrate:up
```

### Rebuilding the Database from Scratch

Roll back all migrations and re-apply them cleanly:

```bash
npm run migrate:reset
```

## Running the Seed Script

Insert realistic sample users and products (safe to run repeatedly without creating duplicates):

```bash
npm run seed
```

## Starting the Server

```bash
npm start
```

The server listens on `http://localhost:3000` (or the `PORT` in `.env`).

## API Endpoints

### Health & Info
- `GET /` — Welcome message
- `GET /api/status` — Server and PostgreSQL connection health check

### Users (`/api/users`)
- `GET /api/users` — Get all users
- `GET /api/users/:id` — Get a user by ID
- `POST /api/users` — Create a user (`name`, `email`, optional `age`)
- `PUT /api/users/:id` — Update a user by ID
- `DELETE /api/users/:id` — Delete a user by ID

### Products (`/api/products`)
- `GET /api/products` — Get all products
- `GET /api/products/:id` — Get a product by ID
- `POST /api/products` — Create a product (`name`, `price`)
- `PUT /api/products/:id` — Update a product by ID
- `DELETE /api/products/:id` — Delete a product by ID

## Example Requests

### Create a User (`POST /api/users`)

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Diana Prince","email":"diana@example.com","age":29}'
```

**Response (`201 Created`):**

```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": 4,
    "name": "Diana Prince",
    "email": "diana@example.com",
    "age": 29,
    "created_at": "2026-12-25T21:00:00.000Z",
    "updated_at": "2026-12-25T21:00:00.000Z"
  }
}
```

### Validation Error (`400 Bad Request`)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```
