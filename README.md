# ProcureSense AI

AI-powered procurement platform for vendor management, RFQ/bidding workflows, contract handling, invoice matching, analytics, and role-based multi-tenant operations.

## Project Overview

ProcureSense AI is a full-stack Final Year Project that combines:

- A Node.js/Express backend API with PostgreSQL.
- A React frontend (Vite) for admin, procurement officer, and vendor workflows.
- AI-assisted features such as chatbot support, invoice matching, and spend analysis.

The platform is designed around procurement lifecycle operations including onboarding vendors, raising RFQs, collecting bids, comparing vendors, issuing purchase orders, managing contracts, and tracking procurement performance.

## Tech Stack

### Backend

- Node.js + Express
- PostgreSQL (`pg`)
- JWT authentication (`jsonwebtoken`)
- Password hashing (`bcryptjs`)
- File uploads (`multer`)
- Email notifications (`nodemailer`)
- AI integrations (`@google/generative-ai`)

### Frontend

- React 18 + Vite
- React Router
- Tailwind CSS
- Recharts
- Framer Motion / GSAP
- Axios

## Repository Structure

```text
.
├── FYP Backend/
│   └── procure-backend/
│       ├── server.js
│       ├── routes/
│       ├── src/
│       ├── migrations/
│       ├── uploads/
│       └── package.json
├── FYP PROJECT update/
│   ├── app/
│   ├── components/
│   ├── pages/
│   ├── src/
│   └── package.json
├── reports/
└── README.md
```

## Core Functional Modules

- Authentication and authorization with role-based access.
- Tenant and user management.
- Vendor onboarding and vendor profile management.
- RFQ creation and bid management.
- Contract management.
- Purchase order management.
- Dashboard and analytics endpoints.
- Audit logs and notification system.
- Report scheduling and admin notification workflows.
- AI chatbot support.
- Invoice matching and vendor invoice processing.
- Vendor comparison and spend analysis.

## Backend API Highlights

Backend entry point: `FYP Backend/procure-backend/server.js`

Key route groups include:

- `/api/auth`
- `/api/tenants`
- `/api/vendors`
- `/api/users`
- `/api/roles`
- `/api/rfqs`
- `/api/bids`
- `/api/contracts`
- `/api/pos`
- `/api/dashboard`
- `/api/admin`
- `/api/analytics`
- `/api/invoice-matching`
- `/api/vendor-invoices`
- `/api/vendor-comparison`
- `/api/notifications`
- `/api/audit-logs`
- `/api/reports`
- `/api/chatbot`

## Setup and Run

### 1) Clone and install root dependencies

```bash
npm install
```

### 2) Run backend

```bash
cd "FYP Backend/procure-backend"
npm install
npm run dev
```

Default backend URL:

- `http://localhost:5000`

### 3) Run frontend

```bash
cd "FYP PROJECT update"
npm install
npm run dev
```

Default frontend URL:

- `http://localhost:5173`

## Environment Configuration

Create environment files for backend and frontend as required (for example database connection, JWT secret, SMTP credentials, and AI provider keys). Keep secrets out of version control.

Suggested backend variables:

- `PORT`
- `NODE_ENV`
- `DATABASE_URL` (or DB host/user/password/name variables)
- `JWT_SECRET`
- `EMAIL_USER`
- `EMAIL_PASS`
- `GEMINI_API_KEY`

## Authentication and Roles

The system enforces role-based controls for major personas:

- Admin
- Procurement Officer
- Vendor

Auth middleware and route guard logic live in:

- `FYP Backend/procure-backend/src/middleware/auth.js`
- `FYP Backend/procure-backend/routes/authRoute.js`

## Quality and Testing

This repository also includes mutation-testing artifacts for software testing evaluation.

### Unit and integration-style tests

```bash
npm test
```

### Coverage

```bash
npm run test:coverage
```

Coverage report:

- `reports/baseline-coverage/index.html`

### Mutation testing (Stryker)

```bash
npm run mutate
```

Reports:

- Baseline: `reports/mutation-baseline/index.html`
- Final: `reports/mutation-final/index.html`

## Current Project Status

- Full-stack implementation available (backend + frontend workspaces).
- Procurement workflows implemented across multiple modules.
- AI-assisted analytics and support features integrated.
- Testing and mutation reports available for authentication target module.

## Notes

- This repository may include both active product code and evaluation artifacts.
- For deployment, use production-grade environment variable management and secure secret storage.

## License

Internal academic project (FYP). Please follow university and team-level usage policies.
