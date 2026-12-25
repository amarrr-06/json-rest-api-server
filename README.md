# Simple JSON REST API Server (Validation & Centralized Error Handling)

A beginner-friendly Node.js and Express.js REST API server featuring **Zod schema validation** for incoming request bodies, a **consistent JSON response format**, and **centralized error-handling middleware** that never leaks stack traces or internal server details.

## Technologies Used

- **Node.js** — JavaScript runtime environment
- **Express.js** — Web framework for routing and middleware
- **Zod** — TypeScript-first schema validation library used in JavaScript for request-body validation

## Project Structure

```text
json rest api server/
├── middleware/
│   ├── errorHandler.js        # AppError class + centralized error-handling middleware
│   └── validate.js            # Reusable request-body validation middleware
├── schemas/
│   └── validationSchemas.js   # Zod schemas for users and products
├── server.js                  # Express app, routes, 404 forwarding, and error handler setup
├── package.json               # Project metadata, scripts, and dependencies
├── README.md                  # Project documentation
└── .gitignore                 # Files and folders excluded from Git
```

## Installation

1. Ensure **Node.js** (and `npm`) are installed.
2. Install dependencies:

```bash
npm install
```

## Running the Server

Start the server:

```bash
npm start
```

By default, the server runs on `http://localhost:3000`. You can change the port by setting the `PORT` environment variable (e.g., `PORT=3001 npm start`).

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Welcome message and server status |
| `GET` | `/api/users` | Get all sample users |
| `POST` | `/api/users` | Create a user (`name`, `email`, optional `age`) |
| `GET` | `/api/products` | Get all sample products |
| `POST` | `/api/products` | Create a product (`name`, `price`) |
| `GET` | `/api/status` | Server health/status check |
| `GET` | `/api/test-error` | Simulates an unexpected server error (for testing centralized error handling) |

## Example Responses

### Successful Response (`201 Created` on `POST /api/users`)

```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": 4,
    "name": "Diana Prince",
    "email": "diana@example.com",
    "age": 29
  }
}
```

### Validation Error Response (`400 Bad Request`)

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

### Unexpected Server Error Response (`500 Internal Server Error`)

```json
{
  "success": false,
  "message": "Internal server error"
}
```

## How Input Validation & Centralized Error Handling Work

1. **Input Validation (`middleware/validate.js` + `schemas/validationSchemas.js`)**:
   Every `POST` route passes its Zod schema into `validate(schema)` before the route handler runs. `schema.safeParse(req.body)` checks required fields, types, and formats (like valid emails and positive numbers). If validation fails, `validate` calls `next(result.error)` so no route needs its own validation error-formatting code.

2. **Centralized Error Handling (`middleware/errorHandler.js`)**:
   Express routes forward all errors—validation errors, `AppError` operational errors (such as `404 Route not found` or `409` duplicate email), malformed JSON `SyntaxError`s, and unexpected runtime errors—to the single `errorHandler` middleware registered at the bottom of `server.js`.

3. **Security**:
   `errorHandler` never sends `err.stack` or internal error messages to API clients. Detailed error logs are printed only to the server console during development (`NODE_ENV !== 'production'`).
