# Simple JSON REST API Server

A beginner-friendly HTTP REST API server built with **Node.js** and **Express.js** that serves JSON responses across multiple routes, including a 404 handler and a global error handler.

## Technologies Used

- **Node.js** — JavaScript runtime for running JavaScript on the server.
- **Express.js** — Lightweight web framework for defining routes, middleware, and HTTP responses.

## Project Structure

```text
json rest api server/
├── server.js       # Main Express application, routes, and error handlers
├── package.json    # Project metadata, scripts, and dependencies
├── README.md       # Project documentation
└── .gitignore      # Files and folders excluded from Git (e.g., node_modules)
```

## Installation

1. Make sure **Node.js** (which includes `npm`) is installed on your machine.
2. Open a terminal in the project folder and install the dependencies:

```bash
npm install
```

## Starting the Server

Run the following command:

```bash
npm start
```

By default, the server listens on port `3000` (`http://localhost:3000`). You can override this by setting the `PORT` environment variable.

## Available API Routes

### 1. `GET /`
Returns a welcome message and server status.

**Example Response (`200 OK`):**
```json
{
  "message": "Welcome to the Simple JSON REST API Server!",
  "status": "OK"
}
```

### 2. `GET /api/users`
Returns a JSON array of sample users (`id`, `name`, `email`).

**Example Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice@example.com"
  },
  {
    "id": 2,
    "name": "Bob Smith",
    "email": "bob@example.com"
  },
  {
    "id": 3,
    "name": "Charlie Brown",
    "email": "charlie@example.com"
  }
]
```

### 3. `GET /api/products`
Returns a JSON array of sample products (`id`, `name`, `price`).

**Example Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "name": "Wireless Mouse",
    "price": 24.99
  },
  {
    "id": 2,
    "name": "Mechanical Keyboard",
    "price": 79.99
  },
  {
    "id": 3,
    "name": "USB-C Hub",
    "price": 39.5
  }
]
```

### 4. `GET /api/status`
Returns the server status and a confirmation message that the server is running.

**Example Response (`200 OK`):**
```json
{
  "status": "running",
  "message": "Server is running smoothly"
}
```

## How the 404 Handler Works

Express checks routes in the order they are defined in `server.js`. If an incoming request does not match any of the defined `GET` routes, it reaches the 404 middleware at the bottom of the route list:

```javascript
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});
```

This sets the HTTP status code to `404` and sends a clean JSON error response instead of Express's default HTML page.

**Example Response (`404 Not Found`):**
```json
{
  "success": false,
  "message": "Route not found"
}
```

## Decisions Made During Development

- **Single-file layout (`server.js`)**: Kept all routes and middleware in one file so a beginner can read the entire request flow top-to-bottom without jumping across multiple folders.
- **In-memory sample arrays**: Used plain JavaScript arrays for `users` and `products` instead of a database to keep setup zero-config.
- **Safe JSON error handling**: Added a 4-argument Express error middleware `(err, req, res, next)` that logs the error on the server while returning only a generic JSON message and status code to the client, avoiding accidental exposure of stack traces or internal details.
- **Minimal dependencies**: Only `express` is installed to keep the project lightweight and easy to understand.
