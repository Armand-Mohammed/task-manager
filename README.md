# Task Manager Application

This repository contains a task management application built with:
- React + TypeScript + Vite
- ASP.NET Core Web API (.NET 8)
- PostgreSQL
- Docker Compose for local startup

## Goals
This project is intentionally designed to be:
- easy to review
- easy to run locally
- aligned to the coding challenge requirements
- structured cleanly without unnecessary complexity

## Quick start
The primary reviewer path is:

```bash
docker compose up --build
```

Then open:
- frontend: `http://localhost:5173`
- Swagger: `http://localhost:8080/swagger`

The frontend opens to a sign-in/register screen. Register a local account, then the task board loads that account's private task queue with an authenticated browser session.

Services started by Docker Compose:
- frontend on `5173`
- backend API on `8080`
- PostgreSQL on `5432`

Docker Desktop or another Docker Engine-compatible runtime must be installed and running first.

## Current verified workflow
The current foundation is verified with:

```bash
dotnet restore backend/src/TaskManager.Api/TaskManager.Api.csproj
dotnet build backend/src/TaskManager.Api/TaskManager.Api.csproj
dotnet test backend/tests/TaskManager.Api.Tests/TaskManager.Api.Tests.csproj
cd frontend
npm install
npm run build
npm run lint
```

Browser verification can also be run against the live Docker stack:

```bash
docker compose up --build -d
cd frontend
npm run test:e2e
```

The Playwright smoke test covers the reviewer-facing browser flow for:
- register user
- create task
- filter by status
- search tasks

## CI and pull request workflow
GitHub Actions validates the repository on pushes and pull requests to `main`.

The workflow currently runs:
- backend restore, build, and API tests
- frontend install, lint, and production build

The workflow file lives at [`.github/workflows/ci.yml`](.github/workflows/ci.yml) and the detailed publish notes live in [`docs/ci-cd.md`](docs/ci-cd.md).

When publishing a feature branch, keep the sequence strict:
1. commit the scoped feature changes
2. push the branch
3. confirm `origin/<branch>` matches local `HEAD`
4. create the PR with `gh pr create`

That ordering prevents the empty-PR issue where the branch exists remotely but the newest local commit has not actually reached GitHub yet.

## Persistence
Tasks are persisted in PostgreSQL through EF Core and stored in the Docker named volume `postgres-data`.

This means:
- `docker compose down` keeps task data
- `docker compose down -v` removes task data

## Local debugging in VS Code
The repository includes a VS Code backend launch configuration that uses the local .NET 8 SDK installed at `C:\Users\Arman\.dotnet`.

To debug locally:

```bash
docker compose up -d postgres
code .
```

Then in VS Code:
- use the `Backend: TaskManager.Api` launch configuration
- start the frontend separately from `frontend/` with `npm run dev`
- browse the app at `http://localhost:5173`

If VS Code was already open before the local .NET 8 SDK was installed, reload the window so the integrated terminal picks up the updated PATH from `.vscode/settings.json`.

## Local URLs
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8080`
- Swagger: `http://localhost:8080/swagger`
- Health: `http://localhost:8080/health`

## Environment and ports
- `ASPNETCORE_ENVIRONMENT=Development`
- `ConnectionStrings__DefaultConnection=Host=postgres;Port=5432;Database=taskmanager;Username=postgres;Password=postgres`
- `Jwt__Issuer=TaskManager.Api`
- `Jwt__Audience=TaskManager.Client`
- `Jwt__SigningKey=local-development-signing-key-change-before-production`
- `Jwt__ExpirationMinutes=60`
- `VITE_API_BASE_URL=http://localhost:8080`
- `Cors__AllowedOrigins__0=http://localhost:5173`
- `Cors__AllowedOrigins__1=http://127.0.0.1:5173`
- backend port: `8080`
- postgres port: `5432`
- frontend port: `5173`

## Architecture summary
### Frontend
- feature-based React structure
- API client layer
- `useTasks` for reads/refetching
- `useTaskMutations` for create/update/delete
- `useTaskFilters` for status filtering and derived UI state
- loading, error, empty, overdue, and delete confirmation states

### Backend
Simple layered architecture:
- Controllers
- Services
- Repositories
- Data
- DTOs
- Models

### Validation
- Data annotations on request DTOs
- additional service-layer business rules

### Persistence
- PostgreSQL
- EF Core + Npgsql
- integer identity key
- UTC timestamps
- status represented by a C# enum and serialized to required string values

## API routes
- `GET /api/v1/tasks`
- `GET /api/v1/tasks?status=todo`
- `GET /api/v1/tasks?status=todo&page=1&pageSize=6&search=review&sortBy=dueDate`
- `GET /api/v1/tasks/{id}`
- `POST /api/v1/tasks`
- `PUT /api/v1/tasks/{id}`
- `DELETE /api/v1/tasks/{id}`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET /health`
- `GET /api/v1/health`

The `/api/v1` prefix is intentional. It creates room for contract changes like paged task results and richer filtering.

The auth routes provide the custom JWT authentication flow used by the frontend. Task CRUD routes require a bearer token and only return tasks owned by the authenticated user.

## Backend rules implemented
- task titles are trimmed and cannot be empty after trimming
- `todo` tasks must include a description
- `UpdatedAt` is refreshed on every update
- due dates are normalized to UTC before persistence
- responses are wrapped for both success and error cases
- task data is scoped to the authenticated user
- task lists support pagination, search, and sort options

## Task list query behavior
`GET /api/v1/tasks` supports:
- `status=todo|in_progress|done`
- `search=<text>` for title/description matches
- `sortBy=createdAt|dueDate|title`
- `page=<number>`
- `pageSize=<number>`

The list route now returns a paged object:

```json
{
  "message": "Tasks retrieved successfully.",
  "data": {
    "items": [],
    "page": 1,
    "pageSize": 6,
    "totalItems": 0,
    "totalPages": 0,
    "statusCounts": {
      "all": 0,
      "todo": 0,
      "inProgress": 0,
      "done": 0
    }
  }
}
```

`statusCounts` reflects the current authenticated user's tasks after any search term is applied, which lets the frontend keep the filter pills informative without extra requests.

## Authentication behavior
Registration and login return a JWT access token plus the authenticated user summary. The frontend stores that session in browser local storage and sends the token as a bearer token on later API calls, including task CRUD requests.

```json
{
  "message": "User logged in successfully.",
  "data": {
    "accessToken": "<jwt>",
    "expiresAt": "2026-04-17T19:00:00Z",
    "user": {
      "id": 1,
      "email": "armand@example.com"
    }
  }
}
```

Use the token with:

```http
Authorization: Bearer <jwt>
```

`GET /api/v1/auth/me` and all `/api/v1/tasks` routes require a valid bearer token and return `401` with the standard wrapped error response when authentication is missing or invalid. Logging out removes the local browser session.

Tasks are scoped to the authenticated user:
- `GET /api/v1/tasks` returns only the current user's tasks
- `GET /api/v1/tasks/{id}` returns `404` when the task does not belong to the current user
- `PUT /api/v1/tasks/{id}` and `DELETE /api/v1/tasks/{id}` also return `404` across ownership boundaries

If you already have an older local Docker database volume from before auth or user-owned tasks were added, recreate the volume once so PostgreSQL gets the current schema:

```bash
docker compose down -v
docker compose up --build
```

## Task fields
- `id` - integer, identity
- `title` - required
- `description` - optional
- `status` - `todo`, `in_progress`, `done`
- `createdAt` - UTC
- `updatedAt` - UTC
- `dueDate` - nullable

## API response style
### Success
```json
{
  "message": "Task created successfully.",
  "data": {
    "id": 1,
    "title": "Finish coding challenge",
    "description": "Implement backend routes",
    "status": "todo",
    "createdAt": "2026-04-09T18:00:00Z",
    "updatedAt": "2026-04-09T18:00:00Z",
    "dueDate": "2026-04-12T00:00:00Z"
  }
}
```

### Error
```json
{
  "message": "Validation failed.",
  "errors": {
    "title": ["Title is required."]
  }
}
```

## Testing expectations
All API routes should have:
- happy path tests
- error path tests
- edge case tests
