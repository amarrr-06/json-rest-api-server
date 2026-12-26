# Secured JSON REST API Server (Node.js + Express + PostgreSQL + JWT)

A beginner-friendly, production-structured REST API built with **Node.js**, **Express.js**, and **PostgreSQL**. It features **bcrypt password hashing**, **JWT authentication**, **strict user data ownership**, **Zod request validation**, **database migrations**, **parameterized SQL queries**, **auth rate limiting**, **centralized error handling**, and **Jest + Supertest integration tests**.

## Technology Stack

- **Runtime & Framework**: Node.js, Express.js
- **Database & Migrations**: PostgreSQL, `pg` (`node-postgres`), `node-pg-migrate`
- **Authentication & Security**: `bcryptjs`, `jsonwebtoken`, `express-rate-limit`, `dotenv`
- **Validation**: `zod`
- **Testing & Dev Tools**: `jest`, `supertest`, `nodemon`

## Prerequisites

- **Node.js** (v18+ recommended) and `npm`
- **PostgreSQL** (running locally or accessible via connection string)

## Installation

1. Clone the repository:

```bash
git clone https://github.com/amarrr-06/json-rest-api-server.git
cd json-rest-api-server
```

2. Install dependencies:

```bash
npm install
```

## PostgreSQL Database Creation

Create both a development database and a separate test database in PostgreSQL:

```sql
CREATE DATABASE json_api_db;
CREATE DATABASE json_api_test_db;
```

## Environment Variable Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update `.env` with your PostgreSQL credentials and a strong random `JWT_SECRET`:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgres://postgres:your_password@localhost:5432/json_api_db
TEST_DATABASE_URL=postgres://postgres:your_password@localhost:5432/json_api_test_db
JWT_SECRET=replace_with_a_long_random_secret_key
JWT_EXPIRES_IN=1h
```

> **Security Note:** `.env` and `.env.*` (except `.env.example`) are excluded in `.gitignore` and must never be committed to Git.

## Database Migrations & Seeding

Run migrations against your development database:

```bash
npm run migrate:up
```

Roll back the latest migration:

```bash
npm run migrate:down
```

Rebuild the database from scratch:

```bash
npm run migrate:reset
```

Run the idempotent seed script (inserts sample users and products without passwords and without creating duplicates):

```bash
npm run seed
```

## Starting the Server

Production mode:

```bash
npm start
```

Development mode (auto-reloads on file changes with `nodemon`):

```bash
npm run dev
```

## Running Automated Tests

Ensure `json_api_test_db` exists and has migrations applied, then run:

```bash
npm test
```

*(Note: Jest sets `NODE_ENV=test` and connects exclusively to `TEST_DATABASE_URL`, never touching your development database.)*

## Authentication Workflow

1. **Register** via `POST /api/auth/register` with `name`, `email`, and `password` (minimum 8 characters). The password is hashed with `bcryptjs` before saving to PostgreSQL.
2. **Login** via `POST /api/auth/login` with `email` and `password`. If valid, the server returns a signed **JWT access token** (`data.token`).
3. **Access Protected Routes** by sending the token in the `Authorization` header:
   ```text
   Authorization: Bearer <your_jwt_token>
   ```
4. **Ownership Enforcement**: `authMiddleware` verifies the JWT and attaches `req.user.id`. Users can only read, update, or delete their own account.

## API Endpoints

### Health & Info
- `GET /` — Welcome message
- `GET /api/status` — Server and PostgreSQL connection health check

### Authentication (`/api/auth`, rate-limited)
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Log in and receive a JWT

### Users (`/api/users`, JWT required)
- `GET /api/users/me` — Get authenticated user's profile
- `PUT /api/users/me` — Update authenticated user's `name` / `age`
- `DELETE /api/users/me` — Delete authenticated user's account
- `GET /api/users/:id` — Get user by ID (owner only; `403` otherwise)
- `PUT /api/users/:id` — Update user by ID (owner only; `403` otherwise)
- `DELETE /api/users/:id` — Delete user by ID (owner only; `403` otherwise)

### Products (`/api/products`)
- `GET /api/products` — Get all products
- `GET /api/products/:id` — Get a product by ID
- `POST /api/products` — Create a product (`name`, `price`)
- `PUT /api/products/:id` — Update a product by ID
- `DELETE /api/products/:id` — Delete a product by ID

## Example Requests

### Register (`POST /api/auth/register`)

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Johnson","email":"alice@example.com","password":"Password123!","age":28}'
```

### Login (`POST /api/auth/login`)

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"Password123!"}'
```

### Protected Request (`GET /api/users/me`)

```bash
curl http://localhost:3000/api/users/me \
  -H "Authorization: Bearer <your_jwt_token>"
```

## Security Features Implemented

- **Password Hashing**: `bcryptjs` with salt rounds (`10`); `password_hash` is never returned in API responses.
- **JWT Verification**: Signature and expiration verification via `jsonwebtoken` and `JWT_SECRET`.
- **Strict Ownership**: User ID is read exclusively from the verified JWT, preventing horizontal privilege escalation (`403 Forbidden`).
- **Rate Limiting**: `express-rate-limit` protects `/api/auth` endpoints against brute-force attempts.
- **SQL Injection Prevention**: Parameterized SQL queries (`$1`, `$2`, ...) everywhere.
- **Safe Error Handling**: Centralized `errorHandler` hides stack traces in production and returns consistent JSON errors.

## Test Coverage Summary

The Jest + Supertest suite (`tests/api.test.js`) runs against PostgreSQL (`json_api_test_db`) and verifies:
- User registration (valid, invalid input, duplicate email)
- User login (valid credentials, incorrect password)
- JWT protection (missing token, invalid token, valid token)
- Ownership enforcement (User A blocked from reading, updating, or deleting User B's data; User A allowed to manage own data without altering `email`)
- Existing Level 3 Products CRUD endpoints
