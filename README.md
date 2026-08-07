# ShopWave API

The backend REST API powering **ShopWave**, a full-featured e-commerce platform — built with Node.js, Express, TypeScript, PostgreSQL, and Prisma, following a layered, production-style architecture.

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)

---

## Overview

ShopWave API is the backend counterpart to the ShopWave frontend (React + TypeScript storefront and admin dashboard). It provides authentication, product catalog management, order processing, review moderation, user management, and contact form handling — all secured with JWT-based auth and role-based access control.

Full interactive API documentation is available via Swagger UI once the server is running, at `/api-docs`.

---

## Tech Stack

| Category         | Technology                                   |
| ---------------- | -------------------------------------------- |
| Runtime          | Node.js                                      |
| Framework        | Express                                      |
| Language         | TypeScript                                   |
| Database         | PostgreSQL                                   |
| ORM              | Prisma 6                                     |
| Authentication   | JWT (access + refresh tokens)                |
| Password Hashing | bcrypt                                       |
| Validation       | Zod                                          |
| Security         | Helmet, CORS, express-rate-limit             |
| Logging          | Morgan                                       |
| API Docs         | Swagger (swagger-jsdoc + swagger-ui-express) |

---

## Architecture

The API follows a layered, feature-based (module) architecture:

```
Request → Middleware (auth, validation, rate-limit)
        → Route
        → Controller (parses request, sends response)
        → Service (business logic, database access via Prisma)
        → Response
```

**Why this matters:** controllers stay thin — they never contain business logic or direct database queries. All real logic lives in services, making it reusable and independent of Express itself. Routes wire everything together and apply the appropriate middleware per endpoint.

---

## Project Structure

```
src/
├── config/              # env config, Prisma client singleton, Swagger config
├── middleware/           # auth (protect/authorize), error handler, rate limiter
├── modules/              # one folder per feature/domain
│   ├── auth/              # register, login, refresh, logout
│   ├── products/          # product CRUD, pagination, search, filtering
│   ├── categories/        # category CRUD, delete protection
│   ├── orders/            # order creation (transactional), status history
│   ├── users/              # admin user management (role, status)
│   ├── reviews/            # review submission + moderation
│   └── contact/            # contact form + admin inbox
├── utils/                # AppError, password hashing, JWT sign/verify
├── app.ts                # Express app setup (middleware + routes mounted)
└── server.ts              # entry point — connects DB, starts server
prisma/
└── schema.prisma          # database schema (PostgreSQL models)
```

Each module follows the same internal pattern: `*.routes.ts → *.controller.ts → *.service.ts`, plus a `*.validation.ts` file containing that module's Zod schemas.

---

## Features

### Authentication

- Register / Login with bcrypt password hashing (12 salt rounds)
- JWT access tokens (short-lived, sent via `Authorization: Bearer` header) + refresh tokens (long-lived, stored as httpOnly cookies)
- Refresh tokens persisted in the database, enabling real server-side revocation on logout
- Role-based access control (`USER` / `ADMIN`) — every account registers as `USER` by default; role is never client-settable
- Account suspension support, enforced at login

### Products

- Full CRUD (admin only for create/update/delete)
- Public browsing with pagination, category filtering, and case-insensitive search
- SKU uniqueness enforcement, low-stock threshold tracking

### Categories

- Full CRUD with automatic slug generation
- Delete protection — cannot remove a category with products still assigned

### Orders

- Order creation is fully transactional (`prisma.$transaction`) — order, order items, and initial status history are created atomically, with product stock decremented safely
- Prices/totals are always calculated server-side from live product data — never trusted from the client
- Stock validation before order creation; insufficient stock rejects the whole order
- Full status history audit trail (Pending → Processing → Shipped → Delivered, or Cancelled/Refunded)
- Customers can view only their own orders; admins can view and update any order

### Users (Admin)

- List/search users with order counts
- Promote/demote role, suspend/reactivate accounts
- Safety guard: an admin cannot modify their own role or suspend their own account

### Reviews

- Customers submit reviews (always start as `PENDING` — never client-settable)
- One review per user per product
- Only `APPROVED` reviews are publicly visible
- Product's average rating automatically recalculates when a review is approved
- Admin moderation: approve/reject, store replies

### Contact Messages

- Public contact form submission, no login required
- Admin inbox: read/unread tracking, replies, deletion

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL (running locally or hosted)

### Installation

```bash
git clone https://github.com/dammar2171/shopwave_api
cd shopwave-backend
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```dotenv
PORT=5000
NODE_ENV=development

DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/shopwave?schema=public"

JWT_ACCESS_SECRET=your-long-random-secret
JWT_REFRESH_SECRET=a-different-long-random-secret
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

CLIENT_URL=http://localhost:5173
```

Generate secure random secrets:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Database Setup

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### Run the server

```bash
npm run dev
```

Server runs at `http://localhost:5000`. Confirm it's working:

```
GET http://localhost:5000/health
```

### API Documentation

Interactive Swagger docs are available at:

```
http://localhost:5000/api-docs
```

---

## Available Scripts

| Script                    | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| `npm run dev`             | Start the dev server with auto-restart on file changes |
| `npm run build`           | Compile TypeScript to `dist/`                          |
| `npm start`               | Run the compiled production build                      |
| `npm run prisma:generate` | Regenerate the Prisma Client                           |
| `npm run prisma:migrate`  | Run database migrations                                |

---

## API Overview

All routes are prefixed with `/api/v1`.

| Module     | Base Path     | Notes                                                         |
| ---------- | ------------- | ------------------------------------------------------------- |
| Auth       | `/auth`       | register, login, refresh, logout                              |
| Products   | `/products`   | public browse, admin manage                                   |
| Categories | `/categories` | public browse, admin manage                                   |
| Orders     | `/orders`     | login required; admin sees all, users see their own           |
| Users      | `/users`      | admin only                                                    |
| Reviews    | `/reviews`    | public read (approved only), login to submit, admin moderates |
| Contact    | `/contact`    | public submit, admin manages inbox                            |

Full request/response schemas, required fields, and status codes for every endpoint are documented in Swagger UI (`/api-docs`).

---

## Security Notes

- Passwords are hashed with bcrypt (12 salt rounds) — never stored or returned in plain text
- Refresh tokens are stored as httpOnly cookies (inaccessible to JavaScript, protecting against XSS token theft) and tracked in the database for real revocation
- Access tokens are short-lived and verified on every protected request via the `protect` middleware
- Role-based authorization (`authorize("ADMIN")`) is enforced server-side on every admin-only route — this is the real security boundary; any frontend-side role checks are UX convenience only
- Rate limiting is applied globally, with a stricter limit specifically on `/auth/login` and `/auth/register` to mitigate brute-force attempts
- All request bodies and query parameters are validated with Zod before touching business logic
- Error responses never leak internal error details or stack traces in production

---

## Roadmap

- [ ] Automated tests (unit + integration)
- [ ] Real transactional email (order confirmations, contact form replies) via SendGrid/Resend
- [ ] Payment gateway integration
- [ ] Image upload handling (Cloudinary or similar)
- [ ] Refresh token rotation
- [ ] Deployment (Render/Railway + managed PostgreSQL)

---

## License

This project is for educational/portfolio purposes.
