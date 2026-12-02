# EventHive – Event & Ticket Booking API

A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

## Project Links

- **Assignment Specification:** [B8A2 Instructions](https://github.com/Apollo-Level2-Web-Dev/B8A2)
- **Live Deployment URL:** [Live Link](https://eventhive-snowy.vercel.app/)
- **Technical Interview Video:** [Google Drive Link](https://drive.google.com/drive/folders/1BR9zfW2keh3i2vmdmJ7kecLhiv89OtcN?usp=sharing)

## Author Details

- **Name:** Bishal Deb Roy
- **Email:** bishaldebroy2000@gmail.com

---

## Tech Stack & Architecture

- **Runtime:** Node.js (v22.x or v24.x LTS)
- **Language:** TypeScript (strict mode enabled)
- **Framework:** Express.js (5.x)
- **Architecture:** Feature-based modular & layered (`route` → `controller` → `service` → `repository`)
- **Database:** PostgreSQL (native `pg` `Pool` driver with parameterized raw SQL queries — no ORM)
- **Authentication:** JWT (`jsonwebtoken`) & `bcrypt`
- **Validation:** Zod
- **Package Manager:** `pnpm` (recommended) / `npm`

---

## Getting Started

Follow the steps below to initialize, configure, and run the project locally.

### 1. Prerequisites

Ensure you have the following installed on your machine:

- [Node.js](https://nodejs.org/) (v22.x or v24.x LTS)
- [pnpm](https://pnpm.io/installation) (recommended) or `npm`
- A PostgreSQL database instance like [Supabase](https://supabase.com/) is used in the project.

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
    JWT_SECRET="jwt_secret_key_here"
    JWT_EXPIRES_IN="7d"
    ```

> [!TIP]
> Using **Supabase** on an IPv4 network, make sure to use the **Connection Pooler URL** (port `5432` or `6543`) to avoid IPv6 `ENETUNREACH` connection issues.

### 5. Initialize the Database Schema

I have used the `schema.sql` script to create the necessary tables (`users`, `events`, `bookings`), constraints, and trigger functions.

**Option A: Using PostgreSQL CLI (`psql`)**

```bash
# Using your database connection string:
psql "<YOUR_DATABASE_URL>" -f schema.sql

# Or using local psql connection:
psql -U postgres -d eventhive -f schema.sql
```

**Option B: Using Supabase / pgAdmin / DBeaver SQL Editor**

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

| Command      | Description                                                               |
| ------------ | ------------------------------------------------------------------------- |
| `pnpm dev`   | Starts the server in development mode with hot-reloading (`tsx watch`).   |
| `pnpm build` | Compiles TypeScript code into JavaScript in the `dist` directory (`tsc`). |
| `pnpm start` | Runs the compiled application from `dist/server.js`.                      |

---

## API Endpoints

**Base URL:** `/api/v1`

Protected endpoints require the `Authorization` header in either format:

- `Authorization: Bearer <JWT_TOKEN>`
- `Authorization: <JWT_TOKEN>`

### Standard Response Formats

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
	"message": "Validation Error",
	"errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

### Authentication

| Method | Endpoint              | Access | Status Codes        | Description                                                             |
| ------ | --------------------- | ------ | ------------------- | ----------------------------------------------------------------------- |
| `POST` | `/api/v1/auth/signup` | Public | `201`, `400`, `409` | Register a new user (`attendee` or `organizer`, defaults to `attendee`) |
| `POST` | `/api/v1/auth/login`  | Public | `200`, `400`, `401` | Authenticate user and receive JWT token (`{ token, user }`)             |

### Events

| Method   | Endpoint             | Access            | Status Codes                      | Description                                                                                                    |
| -------- | -------------------- | ----------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `POST`   | `/api/v1/events`     | Organizer         | `201`, `400`, `401`, `403`        | Create a new event (`available_seats` initialized to `total_seats`)                                            |
| `GET`    | `/api/v1/events`     | Public            | `200`, `400`                      | List all events newest first (supports optional `?search=` case-insensitive match on `title` or `description`) |
| `GET`    | `/api/v1/events/:id` | Public            | `200`, `400`, `404`               | Get a single event with nested `organizer` details                                                             |
| `PATCH`  | `/api/v1/events/:id` | Organizer (Owner) | `200`, `400`, `401`, `403`, `404` | Update event details and recalculate `available_seats` if `total_seats` changes                                |
| `DELETE` | `/api/v1/events/:id` | Organizer (Owner) | `200`, `400`, `401`, `403`, `404` | Delete event (blocked with `400` if confirmed bookings exist; cancelled bookings cascade delete)               |

### Bookings

| Method  | Endpoint                      | Access                | Status Codes                             | Description                                                                      |
| ------- | ----------------------------- | --------------------- | ---------------------------------------- | -------------------------------------------------------------------------------- |
| `POST`  | `/api/v1/bookings`            | Authenticated         | `201`, `400`, `401`, `403`, `404`        | Book tickets for an upcoming event (organizers cannot book their own events)     |
| `GET`   | `/api/v1/bookings`            | Authenticated         | `200`, `401`                             | Get the authenticated user's bookings with nested `event` details, newest first  |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated (Owner) | `200`, `400`, `401`, `403`, `404`, `409` | Cancel a confirmed booking before the event starts and restore `available_seats` |

For full request/response JSON payloads for all 10 endpoints, see [doc/API-Documentation.md](doc/API-Documentation.md).
