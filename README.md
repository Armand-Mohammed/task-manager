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

## Reviewer experience
The target reviewer experience for the completed challenge is:

```bash
docker compose up --build
```

Target services:
- frontend
- backend
- postgres

## Docker status
The application source is wired for Docker Compose with:
- PostgreSQL on `5432`
- backend API on `8080`
- frontend on `5173`

To run the full stack locally, Docker Desktop or another Docker Engine-compatible runtime must be installed and running on the machine first.

## Current verified workflow
The current foundation is verified with:

```bash
dotnet restore backend/TaskManager.sln
dotnet build backend/TaskManager.sln
dotnet test backend/tests/TaskManager.Api.Tests/TaskManager.Api.Tests.csproj
cd frontend
npm install
npm run build
npm run lint
```

## Local URLs
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8080`
- Swagger: `http://localhost:8080/swagger`

## Environment and ports
- `ASPNETCORE_ENVIRONMENT=Development`
- `ConnectionStrings__DefaultConnection=Host=postgres;Port=5432;Database=taskmanager;Username=postgres;Password=postgres`
- `VITE_API_BASE_URL=http://localhost:8080`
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
- `GET /tasks`
- `GET /tasks?status=todo`
- `GET /tasks/{id}`
- `POST /tasks`
- `PUT /tasks/{id}`
- `DELETE /tasks/{id}`
- `GET /health`

## Backend rules implemented
- task titles are trimmed and cannot be empty after trimming
- `todo` tasks must include a description
- `UpdatedAt` is refreshed on every update
- due dates are normalized to UTC before persistence
- responses are wrapped for both success and error cases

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
