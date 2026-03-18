# OrgCompany UI — Angular Frontend

The Angular 17 frontend for the Organization & Company Management system. Built with Angular Material for a professional, responsive UI.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18.x or 20.x | https://nodejs.org |
| npm | 9.x+ | Included with Node.js |
| Angular CLI | 17.x | `npm install -g @angular/cli` |

> **Verify your setup:**
> ```bash
> node -v    # Should print v18.x or v20.x
> npm -v     # Should print 9.x or higher
> ng version # Should show Angular CLI 17.x
> ```

---

## Project Structure

```
org-company-ui/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── interceptors/       ← HTTP error interceptor (global error handling)
│   │   │   ├── models/             ← TypeScript interfaces (Organization, Company, etc.)
│   │   │   └── services/           ← API services (OrganizationService, CompanyService)
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   └── confirm-dialog/ ← Reusable confirmation dialog
│   │   │   └── shared.module.ts    ← All Angular Material imports
│   │   ├── features/
│   │   │   ├── organizations/      ← Organization List + Add/Edit Form
│   │   │   └── companies/          ← Company List + Add/Edit Form
│   │   ├── app.component.ts        ← Root layout with sidenav
│   │   ├── app.module.ts
│   │   └── app-routing.module.ts
│   ├── environments/
│   │   ├── environment.ts          ← Development API URL
│   │   └── environment.production.ts
│   ├── styles.scss                 ← Global styles
│   └── index.html
├── angular.json
├── package.json
└── tsconfig.json
```

---

## Setup & Run

### Step 1 — Install Dependencies

```bash
cd org-company-ui
npm install
```

This will install all packages listed in `package.json` including Angular 17 and Angular Material.

### Step 2 — Configure the API URL

Open `src/environments/environment.ts` and update the `apiUrl` to match where your .NET backend is running:

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://localhost:5001/api'   // ← Change this if your API runs on a different port
};
```

> **Note:** The backend defaults to `https://localhost:5001`. If you run it on a different port, update this value accordingly.

### Step 3 — Start the Backend First

Make sure the .NET backend is running before starting the Angular app. See the backend `README.md` for instructions.

### Step 4 — Run the Angular App

```bash
ng serve
```

The app will start at **http://localhost:4200** and automatically reload when you make changes.

To open automatically in the browser:
```bash
ng serve --open
```

---

## Features

### Organizations
- **Organization Inquiry** — Search by name, code, and country with case-insensitive partial matching
- **Organization List** — Sortable, paginated table with Edit and Delete actions
- **Add Organization** — Form with full validation; Code is automatically uppercased
- **Edit Organization** — Pre-populated form with audit date fields (read-only)
- Confirmation dialog before delete

### Companies
- **Company Inquiry** — Search by organization (required), name, code, country
- **Company List** — Sortable, paginated table showing organization name, code, name, phone, country
- **Add Company** — Form with organization dropdown and "Get Organization Details" button
  - When clicked, auto-fills Country, Phone, and Full Address from the selected organization
  - If fields are already filled, shows a confirmation dialog before overriding
- **Edit Company** — Pre-populated form with audit date fields (read-only)
- Confirmation dialog before delete

### UX Features
- Global HTTP error interceptor — shows a snackbar notification on API errors
- Loading progress bar during data fetch (lazy loading as per spec)
- Success/error snackbar notifications for all save/delete operations
- Responsive layout with Angular Material sidenav

---

## Building for Production

```bash
ng build --configuration production
```

Output files will be in the `dist/org-company-ui/` directory. Deploy these static files to any web server (Nginx, Apache, Azure Static Web Apps, etc.).

For production, update `src/environments/environment.production.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://your-production-api.com/api'
};
```

---

## Running with a Proxy (Alternative to CORS)

If you prefer to avoid CORS, create `proxy.conf.json` at the root:

```json
{
  "/api": {
    "target": "https://localhost:5001",
    "secure": false,
    "changeOrigin": true
  }
}
```

Then run:
```bash
ng serve --proxy-config proxy.conf.json
```

And update `environment.ts` to use `/api` as the base URL.

---

## Common Issues

| Problem | Solution |
|---------|----------|
| `ng: command not found` | Run `npm install -g @angular/cli` |
| `EACCES` permission error on npm install | Use `sudo npm install` or fix npm permissions |
| API calls fail with CORS error | Make sure the backend CORS policy allows `http://localhost:4200` |
| Blank page after `ng serve` | Check browser console — likely an API URL mismatch in `environment.ts` |
| `Cannot find module '@angular/material'` | Run `npm install` again inside the `org-company-ui` folder |

---

## Useful Angular CLI Commands

```bash
# Start dev server
ng serve

# Build for production
ng build --configuration production

# Run unit tests
ng test

# Check for linting issues
ng lint

# Generate a new component
ng generate component features/my-feature/pages/my-page
```
