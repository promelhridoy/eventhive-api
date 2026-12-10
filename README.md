# EventHive – Event & Ticket Booking Platform API

A scalable, modular RESTful backend for managing community events, ticket reservations with seat inventory, and role-based access control.

Built with **Node.js**, **TypeScript (strict mode)**, **Express 5**, and **PostgreSQL** using native parameterized SQL (no ORM).

---

## Live Links & Submission

| Item | Link |
|------|------|
| **Live API** | [https://eventhive-api-xi.vercel.app](https://eventhive-api-xi.vercel.app) |
| **GitHub Repository** | [https://github.com/promelhridoy/eventhive-api](https://github.com/promelhridoy/eventhive-api) |
| **Technical Interview Video** | [https://drive.google.com/file/d/1a5U0F5cBIDZUrbAf0Ro3QLn78OY-sM70/view?usp=sharing] |

---

## Technology Stack

- **Runtime:** Node.js (LTS 22.x / 24.x)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5.x (feature-based modular & layered architecture)
- **Database:** PostgreSQL (NeonDB)
- **Driver:** Native `pg` Pool with parameterized queries (no ORM)
- **Auth:** JWT (`jsonwebtoken`) + `bcrypt` (salt rounds 8–12)
- **Validation:** Zod + centralized error middleware
- **Error Handling:** Custom `AppError` + 4-parameter error middleware
- **Build & Deploy:** `tsup` → Vercel

---

## Features & Roles

### Attendee (default)

- Register and login
- Browse and search all events (public)
- Book tickets (seat validation + price calculation)
- View own booking history
- Cancel own bookings (seats restored automatically)

### Organizer

- All attendee permissions
- Cannot book their own events (`403 Forbidden`)
- Create, update, and delete own events
- Events with confirmed bookings cannot be deleted (`400 Bad Request`)

---

## Project Structure

```text
├── README.md
├── package.json
├── tsconfig.json
├── .env.example
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate.middleware.ts
    ├── utils/
    └── modules/
        ├── auth/
        ├── event/
        └── booking/
```

---

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/promelhridoy/eventhive-api.git
cd eventhive-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment variables

Copy `.env.example` to `.env` and fill in the values:

```env
DATABASE_URL=postgresql://username:password@host/database?sslmode=require
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
PORT=5000
```

### 4. Run the application

```bash
# Development
npm run dev

# Production build
npm run build
npm start
```

---

## Authentication

Protected routes require a JWT in the `Authorization` header.  
Both formats are accepted:

```http
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

JWT payload structure:

```json
{
  "id": 1,
  "role": "organizer"
}
```

---

## API Endpoints

**Base URL:** `https://eventhive-api-xi.vercel.app/api/v1`

### 1. Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/auth/signup` | Public | Register a new user |
| `POST` | `/auth/login` | Public | Login and receive JWT |

**Signup Request Body:**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

> `role` is optional. Defaults to `"attendee"`.

**Login Request Body:**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

---

### 2. Events

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/events` | Organizer | Create a new event |
| `GET` | `/events` | Public | List all events (`?search=` optional) |
| `GET` | `/events/:id` | Public | Get single event with organizer |
| `PATCH` | `/events/:id` | Owner Organizer | Update event |
| `DELETE` | `/events/:id` | Owner Organizer | Delete event |

**Create Event Body:**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**Update Event Body (any subset of fields):**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

---

### 3. Bookings

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/bookings` | Authenticated | Book tickets |
| `GET` | `/bookings` | Authenticated | Own booking history |
| `PATCH` | `/bookings/:id/cancel` | Booking Owner | Cancel booking |

**Book Tickets Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

---

## Standard Response Format

**Success Response:**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | Successful GET / PATCH / DELETE |
| `201` | Resource created (POST) |
| `400` | Validation error, insufficient seats, past event, or blocked deletion |
| `401` | Missing, invalid, or expired token |
| `403` | Forbidden (wrong role or not owner) |
| `404` | Resource not found |
| `409` | Conflict (duplicate email or already cancelled) |
| `500` | Unexpected server error |

---

## Author

**Promel Hridoy**  
GitHub: [promelhridoy](https://github.com/promelhridoy)
```