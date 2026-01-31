# Multi-Provider OAuth 2.0 Authentication Service

A secure, production-ready RESTful authentication service built with Express.js, PostgreSQL, Redis, and Docker.

## Features

- **Local Authentication**: Secure email/password registration and login.
- **OAuth 2.0**: Social login support for Google and GitHub.
- **JWT Management**: Stateless Access Tokens and Refresh Token rotation/management.
- **RBAC**: Role-Based Access Control (Admin vs User).
- **Security**: Rate limiting, Helmet (security headers), CORS enabled.
- **Containerization**: Full Docker support for App, Database, and Cache.

## Prerequisites

- Docker and Docker Compose installed.

## Setup & Run

1.  **Clone the repository** (if applicable).
2.  **Environment Setup**:
    Copy the example environment file:
    ```bash
    cp .env.example .env
    ```
    *Note: The `docker-compose.yml` already uses variables or defaults, but you can configure local secrets in `.env` if needed.*

3.  **Start the Application**:
    Run the following command to build and start all services:
    ```bash
    docker-compose up --build
    ```

    The service will be available at `http://localhost:8080`.

4.  **Database Seeding**:
    The database is automatically seeded on the first run with the following credentials (from `submission.json`):
    - **Admin**: `admin@example.com` / `AdminPassword123!`
    - **User**: `user@example.com` / `UserPassword123!`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user.
- `POST /api/auth/login` - Login with email/password.
- `POST /api/auth/refresh` - Refresh access token.
- `GET /api/auth/google` - Initiate Google OAuth.
- `GET /api/auth/github` - Initiate GitHub OAuth.

### User Management
- `GET /api/users/me` - Get current user profile (Authenticated).
- `PATCH /api/users/me` - Update current user profile (Authenticated).
- `GET /api/users` - List all users (Admin only).

## Project Structure

- `src/` - Application source code.
    - `controllers/` - Request handlers.
    - `routes/` - API route definitions.
    - `middlewares/` - Auth, RBAC, Rate Limit middlewares.
    - `config/` - Database, Redis, Passport configurations.
    - `utils/` - Helper functions (tokens).
- `prisma/` - Database schema definition.
- `seeds/` - Database initialization scripts.
- `docker-compose.yml` - Container orchestration.

## Testing
To verify the application, you can use Postman or curl to interact with the endpoints using the provided test credentials.
