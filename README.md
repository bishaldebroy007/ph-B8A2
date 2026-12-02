# EventHive – Event & Ticket Booking API

A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

## Instructions / Goal

- **Assignment Link:** [B8A2 Instructions list](https://github.com/Apollo-Level2-Web-Dev/B8A2)

## Author Details

- **Name:** Bishal Deb Roy
- **Email:** bishaldebroy2000@gmail.com

---

## Tech Stack

- **Runtime:** Node.js (v20+ or v22+ LTS recommended)
- **Language:** TypeScript
- **Framework:** Express.js (5.x)
- **Database:** PostgreSQL (with raw SQL & `pg` connection pool)
- **Authentication:** JWT (`jsonwebtoken`) & `bcrypt`
- **Validation:** Zod
- **Package Manager:** `pnpm` (recommended) / `npm`

---

## Getting Started

Follow the steps below to initialize, configure, and run the project locally.

### 1. Prerequisites

Ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v20+ or v22+ LTS)
- [pnpm](https://pnpm.io/installation) (recommended) or `npm`
- A PostgreSQL database instance (local PostgreSQL or a hosted instance like [Supabase](https://supabase.com/) / [Neon](https://neon.tech/))

### 2. Clone the Repository

```bash
git clone <repository-url>
cd "Assignment 2"
```

### 3. Install Dependencies

Using `pnpm` (recommended):
```bash
pnpm install
```

Or using `npm`:
```bash
npm install
```

### 4. Configure Environment Variables

1. Copy the sample environment file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and fill in your configuration:
   ```env
   # PostgreSQL connection string
   DATABASE_URL="postgresql://username:password@localhost:5432/eventhive"

   # Application Port
   PORT=5000

   # JWT secret key & expiration
   JWT_SECRET="your_jwt_secret_key_here"
   JWT_EXPIRES_IN="7d"
   ```

> [!TIP]
> If using **Supabase** on an IPv4 network, make sure to use the **Connection Pooler URL** (port `5432` or `6543`) to avoid IPv6 `ENETUNREACH` connection issues.

### 5. Initialize the Database Schema

Run the `schema.sql` script to create the necessary tables (`users`, `events`, `bookings`), constraints, and trigger functions.

**Option A: Using PostgreSQL CLI (`psql`)**
```bash
# Using your database connection string:
psql "<YOUR_DATABASE_URL>" -f schema.sql

# Or using local psql connection:
psql -U postgres -d eventhive -f schema.sql
```

**Option B: Using Supabase / Neon / pgAdmin / DBeaver SQL Editor**
1. Open the [schema.sql](schema.sql) file in your editor.
2. Copy all the SQL statements.
3. Paste and execute them inside your cloud dashboard's SQL Editor (e.g., Supabase SQL Editor or Neon Console).

---

## Running the Application

### Development Mode (with hot-reload)

Start the development server powered by `tsx`:
```bash
pnpm dev
# or: npm run dev
```

The server will start on `http://localhost:5000` (or the port specified in your `.env`).

### Production Mode

1. **Build the TypeScript source code:**
   ```bash
   pnpm build
   # or: npm run build
   ```

2. **Start the production server:**
   ```bash
   pnpm start
   # or: npm run start
   ```

### Verify Installation

You can check if the API is running by visiting the root health endpoint:
```bash
curl http://localhost:5000/
```

**Expected Response:**
```json
{
  "success": true,
  "message": "EventHive API is running"
}
```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Starts the server in development mode with hot-reloading (`tsx watch`). |
| `pnpm build` | Compiles TypeScript code into JavaScript in the `dist` directory (`tsc`). |
| `pnpm start` | Runs the compiled application from `dist/server.js`. |

---

## API Endpoints

**Base URL:** `/api/v1`

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`attendee` or `organizer`, defaults to `attendee`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and receive JWT token |

### Events

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/events` | Organizer | Create a new event |
| `GET` | `/api/v1/events` | Public | List all events (supports optional `?search=` query on title/description) |
| `GET` | `/api/v1/events/:id` | Public | Get a single event with organizer details |
| `PATCH` | `/api/v1/events/:id` | Organizer (Owner) | Update event details and recalculate `available_seats` if `total_seats` changes |
| `DELETE` | `/api/v1/events/:id` | Organizer (Owner) | Delete event (blocked if confirmed bookings exist) |

### Bookings

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets for an event (organizers cannot book their own events) |
| `GET` | `/api/v1/bookings` | Authenticated | Get the authenticated user's booking history |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated (Owner) | Cancel a confirmed booking and restore event seats |
