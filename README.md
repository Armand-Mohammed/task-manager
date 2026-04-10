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
The application is being built so a reviewer can run the full app with a single command:

```bash
docker compose up --build
```

Expected services:
- frontend
- backend
- postgres

## Local URLs
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8080`
- Swagger: `http://localhost:8080/swagger`

## Architecture summary
### Frontend
- feature-based React structure
- API client layer
- `useTasks` for reads/refetching
- `useTaskMutations` for create/update/delete
- `useTaskFilters` for status filtering and derived UI state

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
