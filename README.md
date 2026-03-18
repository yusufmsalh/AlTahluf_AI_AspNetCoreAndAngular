# OrgCompany — Full-Stack Application

A full-stack web application for managing Organizations and Companies, built with:
- **Backend:** ASP.NET Core 8 · Clean Architecture · Entity Framework Core · SQL Server
- **Frontend:** Angular 17 · Angular Material · Reactive Forms

---

## Architecture

```
Backend (Clean Architecture)
├── OrgCompany.Domain          → Entities, Repository Interfaces
├── OrgCompany.Application     → DTOs, Service Interfaces & Implementations
├── OrgCompany.Infrastructure  → EF Core DbContext, Repository Implementations, Migrations
└── OrgCompany.API             → REST Controllers, Middleware, DI Registration

Frontend (Angular)
└── org-company-ui/
    ├── core/                  → API services, interceptors, models
    ├── shared/                → Reusable components
    └── features/
        ├── organizations/     → Organization Search + Add/Edit
        └── companies/         → Company Search + Add/Edit
```

---

## Prerequisites

| Tool | Minimum Version |
|------|----------------|
| .NET SDK | 8.0 |
| SQL Server
| Node.js | 18.x |
| Angular CLI | 17.x (`npm install -g @angular/cli`) |

---

## Backend Setup

### 1. Configure the Database Connection

Edit `OrgCompany.API/appsettings.json`:


For a full SQL Server instance:
```
Server=YOUR_SERVER;Database=OrgCompanyDb;User Id=sa;Password=YOUR_PASSWORD;TrustServerCertificate=True;
```

### 2. Apply Migrations

```bash
cd backend
dotnet ef database update --project OrgCompany.Infrastructure --startup-project OrgCompany.API
```

> The app also auto-migrates on startup in development mode.

> or use manual script .

### 3. Run the API

```bash
cd OrgCompany.API
dotnet run
```

The API will start at:
- **HTTP:**  `http://localhost:56098`
- **HTTPS:** `https://localhost:56098`
- **Swagger UI:** `https://localhost:56098/swagger`

---

## Frontend Setup

### 1. Install Dependencies

```bash
cd org-company-ui
npm install
```

### 2. Configure API URL

Edit `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://localhost:5001/api'
};
```

### 3. Run the Angular App

```bash
ng serve
```

The app will open at `http://localhost:4200`.

---

## API Endpoints

### Organizations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/organizations` | Get all (for dropdowns) |
| GET | `/api/organizations/{id}` | Get by ID |
| GET | `/api/organizations/search` | Search with filters + pagination |
| POST | `/api/organizations` | Create |
| PUT | `/api/organizations/{id}` | Update |
| DELETE | `/api/organizations/{id}` | Delete |

#### Search Query Parameters
| Param | Type | Description |
|-------|------|-------------|
| `name` | string | Partial, case-insensitive match |
| `code` | string | Partial, case-insensitive match |
| `country` | string | Exact match (or "All" to skip) |
| `page` | int | Default: 1 |
| `pageSize` | int | Default: 10 |
| `sortColumn` | string | `name`, `code`, `phone` |
| `ascending` | bool | Default: true |

### Companies

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/companies/{id}` | Get by ID |
| GET | `/api/companies/search` | Search with filters + pagination |
| POST | `/api/companies` | Create |
| PUT | `/api/companies/{id}` | Update |
| DELETE | `/api/companies/{id}` | Delete |

---

## Testing with Postman

### Import Collection

1. Open Postman → Import → select `OrgCompany.postman_collection.json` (included)

### Example Requests

**Create Organization:**
```json
POST /api/organizations
{
  "name": "Global Tech Inc.",
  "code": "GTI",
  "country": "United States",
  "phone": "+1-555-0100",
  "fullAddress": "123 Main Street, New York, NY 10001"
}
```

**Search Organizations:**
```
GET /api/organizations/search?name=global&page=1&pageSize=10&sortColumn=name&ascending=true
```

**Create Company:**
```json
POST /api/companies
{
  "organizationId": 1,
  "name": "GTI Solutions LLC",
  "code": "GTIS",
  "country": "United States",
  "phone": "+1-555-0200",
  "fullAddress": "456 Park Ave, New York, NY 10022"
}
```

---

## API Response Format

All endpoints return a consistent envelope:

```json
{
  "success": true,
  "data": { ... },
  "message": "Organization saved successfully.",
  "errors": null,
  "timestamp": "2024-01-01T12:00:00Z"
}
```

Error response:
```json
{
  "success": false,
  "data": null,
  "message": "Organization with ID 99 was not found.",
  "statusCode": 404,
  "timestamp": "2024-01-01T12:00:00Z"
}
```

---

## Logging

Logs are written to the console. Key logged events:
- Organization / Company **created**, **updated**, **deleted**
- All **unhandled exceptions** (with stack trace in Debug mode)
- Search queries at **Debug** level

In production, configure Serilog or Application Insights by adding the relevant NuGet packages and updating `Program.cs`.

---

## Running Migrations Manually

```bash
# Add a new migration
dotnet ef migrations add MigrationName \
  --project OrgCompany.Infrastructure \
  --startup-project OrgCompany.API

# Apply migrations
dotnet ef database update \
  --project OrgCompany.Infrastructure \
  --startup-project OrgCompany.API

# Rollback
dotnet ef database update PreviousMigrationName \
  --project OrgCompany.Infrastructure \
  --startup-project OrgCompany.API
```
## Creating DB using script:
 DB Script is created with name :OrgCompany_Database_Setup.sql with seed data if you have an issue applying migrations
