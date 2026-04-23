# Task Manager Roadmap

This roadmap evolves the app from a completed coding challenge into a portfolio-ready case study while keeping the architecture understandable and interview-friendly.

## Guiding principles
- Keep the simple layered backend architecture: Controllers -> Services -> Repositories -> Data.
- Avoid CQRS, MediatR, Redux, and generic repositories unless a future requirement clearly justifies them.
- Prefer changes that teach concrete application-development tradeoffs.
- Keep Docker Compose as the reliable local reviewer path.

## Phase 1: API Versioning
Status: complete

Introduce versioned API routes before making breaking response-contract changes.

Current route direction:
- `GET /api/v1/tasks`
- `GET /api/v1/tasks?status=todo`
- `GET /api/v1/tasks/{id}`
- `POST /api/v1/tasks`
- `PUT /api/v1/tasks/{id}`
- `DELETE /api/v1/tasks/{id}`
- `GET /api/v1/health`

Why:
- Pagination will change the list response shape from an array to a paged object.
- Auth routes fit naturally under the same versioned API prefix.
- The project gets a clearer public contract before expanding.

## Phase 2: Custom JWT Authentication
Status: in progress

Add lightweight custom authentication rather than ASP.NET Core Identity.

Completed backend foundation:
- user registration
- user login
- PBKDF2 password hashing
- JWT generation
- token expiration
- protected `GET /api/v1/auth/me` route
- integration tests for auth route behavior
- frontend login/register/logout flow
- local browser session persistence

Remaining scope:
- continue hardening auth UX and production secret handling as deployment approaches

Why custom auth:
- It is easier to explain in an interview.
- It exposes the mechanics of authentication, tokens, claims, and protected routes.
- It avoids framework magic while staying useful for a portfolio app.

Production note:
- A production system would often use ASP.NET Core Identity or an external identity provider.

## Phase 3: User-Owned Tasks
Status: complete

Attach tasks to authenticated users.

Completed scope:
- added `UserId` ownership to tasks
- required authentication for task CRUD routes
- scoped list, read, update, and delete operations to the current user
- added tests for unauthenticated access and cross-user authorization boundaries

Key learning goal:
- Authentication proves who the user is.
- Authorization enforces what data the user can access.

## Phase 4: Pagination And Advanced Filtering
Status: in progress

Expand filtering beyond status and introduce paged list responses.

Completed scope so far:
- paged task response shape
- backend query params for `status`, `search`, `sortBy`, `page`, and `pageSize`
- frontend search, sort, and pagination controls
- integration tests for pagination, search, and sort behavior

Potential query shape:
```http
GET /api/v1/tasks?status=todo&page=1&pageSize=10&search=review&sortBy=dueDate
```

Potential response shape:
```json
{
  "message": "Tasks retrieved successfully.",
  "data": {
    "items": [],
    "page": 1,
    "pageSize": 10,
    "totalItems": 42,
    "totalPages": 5
  }
}
```

Why:
- It turns the API into a more realistic data-access case study.
- It gives room to discuss response contracts, query validation, and database efficiency.

## Phase 5: Error Handling Strategy
Standardize the error response contract further.

Planned scope:
- add stable error codes
- keep validation errors predictable
- distinguish validation, not found, auth, and unexpected errors
- consider correlation or request IDs

Example direction:
```json
{
  "message": "Validation failed.",
  "code": "validation_error",
  "errors": {
    "title": ["Title cannot be empty."]
  }
}
```

## Phase 6: Unit Tests
Keep integration tests as the contract safety net and add unit tests only where they add value.

Good unit-test candidates:
- task service business rules
- auth service
- token service
- pagination query logic
- authorization guard behavior

Keep integration tests for:
- route status codes
- response contracts
- database behavior
- authenticated endpoint behavior

## Phase 7: Observability With Grafana
Add observability once the API has auth and more realistic usage paths.

Planned scope:
- Grafana in Docker Compose
- metrics collection path, likely Prometheus-compatible
- basic API/dashboard visibility
- request count, error count, latency, and service health signals

Why:
- It creates a strong senior-level discussion around operating software, not just building features.
- It pairs well with the future deployment phase.

## Phase 8: Deployment
Delay deployment decisions until the app is ready for hosting.

Constraints:
- no paid services
- prefer free-tier options only
- keep Docker Compose as the guaranteed local fallback

Topics to revisit:
- hosted frontend
- hosted API
- managed or free-tier PostgreSQL
- production CORS
- secrets and environment variables
- database migrations
- CI checks
