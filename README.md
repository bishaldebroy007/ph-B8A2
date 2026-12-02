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
| `pnpm build` | Compiles TypeScript code into JavaScript in the `dist` directory (`tsup`). |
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

### 1. Authentication Endpoints

#### 1.1 User Registration

- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Request Body:**
  ```json
  {
  	"name": "Sarah Connor",
  	"email": "sarah@eventhive.com",
  	"password": "securePassword123",
  	"role": "organizer"
  }
  ```
  - `role` is optional (`"attendee"` | `"organizer"`), defaults to `"attendee"`.
  - `password` minimum length: 6 characters.
- **Success Response (`201 Created`):**
  ```json
  {
  	"success": true,
  	"message": "User registered successfully",
  	"data": {
  		"id": 1,
  		"name": "Sarah Connor",
  		"email": "sarah@eventhive.com",
  		"role": "organizer",
  		"created_at": "2026-11-15T09:00:00.000Z",
  		"updated_at": "2026-11-15T09:00:00.000Z"
  	}
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Validation failure
  - `409 Conflict` – Email already registered

#### 1.2 User Login

- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
  	"email": "sarah@eventhive.com",
  	"password": "securePassword123"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
  	"success": true,
  	"message": "Login successful",
  	"data": {
  		"token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  		"user": {
  			"id": 1,
  			"name": "Sarah Connor",
  			"email": "sarah@eventhive.com",
  			"role": "organizer"
  		}
  	}
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Validation failure
  - `401 Unauthorized` – Invalid email or password

---

### 2. Events Endpoints

#### 2.1 Create Event

- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` role only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Request Body:**
  ```json
  {
  	"title": "TypeScript Advanced Architecture",
  	"description": "Deep dive into enterprise TS patterns and modular design.",
  	"category": "tech",
  	"date": "2026-12-10T10:00:00.000Z",
  	"location": "Dhaka Tech Hub",
  	"total_seats": 50,
  	"price": 1500.0
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
  	"success": true,
  	"message": "Event created successfully",
  	"data": {
  		"id": 1,
  		"title": "TypeScript Advanced Architecture",
  		"description": "Deep dive into enterprise TS patterns and modular design.",
  		"category": "tech",
  		"date": "2026-12-10T10:00:00.000Z",
  		"location": "Dhaka Tech Hub",
  		"total_seats": 50,
  		"available_seats": 50,
  		"price": "1500.00",
  		"organizer_id": 1,
  		"created_at": "2026-11-15T10:30:00.000Z",
  		"updated_at": "2026-11-15T10:30:00.000Z"
  	}
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Validation failure
  - `401 Unauthorized` – Missing or invalid token
  - `403 Forbidden` – Caller is not an organizer

#### 2.2 Get All Events

- **Endpoint:** `GET /api/v1/events`
- **Access:** Public
- **Query Parameters:**
  - `search` *(optional)* – Case-insensitive partial match (`ILIKE`) on `title` or `description`. When omitted, returns all events ordered by `created_at` descending.
- **Success Response (`200 OK`):**
  ```json
  {
  	"success": true,
  	"message": "Events retrieved successfully",
  	"data": [
  		{
  			"id": 1,
  			"title": "TypeScript Advanced Architecture",
  			"description": "Deep dive into enterprise TS patterns and modular design.",
  			"category": "tech",
  			"date": "2026-12-10T10:00:00.000Z",
  			"location": "Dhaka Tech Hub",
  			"total_seats": 50,
  			"available_seats": 50,
  			"price": "1500.00",
  			"organizer_id": 1,
  			"created_at": "2026-11-15T10:30:00.000Z",
  			"updated_at": "2026-11-15T10:30:00.000Z"
  		}
  	]
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Invalid query parameter

#### 2.3 Get Single Event by ID

- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public
- **Success Response (`200 OK`):**
  ```json
  {
  	"success": true,
  	"message": "Event retrieved successfully",
  	"data": {
  		"id": 1,
  		"title": "TypeScript Advanced Architecture",
  		"description": "Deep dive into enterprise TS patterns and modular design.",
  		"category": "tech",
  		"date": "2026-12-10T10:00:00.000Z",
  		"location": "Dhaka Tech Hub",
  		"total_seats": 50,
  		"available_seats": 50,
  		"price": "1500.00",
  		"organizer_id": 1,
  		"organizer": {
  			"id": 1,
  			"name": "Sarah Connor",
  			"email": "sarah@eventhive.com"
  		},
  		"created_at": "2026-11-15T10:30:00.000Z",
  		"updated_at": "2026-11-15T10:30:00.000Z"
  	}
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Invalid event ID
  - `404 Not Found` – Event not found

#### 2.4 Update Event

- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (`organizer` who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Request Body:** *(at least one field required)*
  - Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`
  ```json
  {
  	"title": "TypeScript Masterclass",
  	"total_seats": 60
  }
  ```
- **Notes:**
  - When `total_seats` is updated, `available_seats` is recalculated as `new_total_seats - confirmed_tickets_sold`.
  - Updating `price` only affects future bookings.
- **Success Response (`200 OK`):**
  ```json
  {
  	"success": true,
  	"message": "Event updated successfully",
  	"data": {
  		"id": 1,
  		"title": "TypeScript Masterclass",
  		"description": "Deep dive into enterprise TS patterns and modular design.",
  		"category": "tech",
  		"date": "2026-12-10T10:00:00.000Z",
  		"location": "Dhaka Tech Hub",
  		"total_seats": 60,
  		"available_seats": 60,
  		"price": "1500.00",
  		"organizer_id": 1,
  		"created_at": "2026-11-15T10:30:00.000Z",
  		"updated_at": "2026-11-15T11:00:00.000Z"
  	}
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Validation failure, empty body, or `total_seats` below confirmed tickets sold
  - `401 Unauthorized` – Missing or invalid token
  - `403 Forbidden` – Not the event owner
  - `404 Not Found` – Event not found

#### 2.5 Delete Event

- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (`organizer` who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Success Response (`200 OK`):**
  ```json
  {
  	"success": true,
  	"message": "Event deleted successfully",
  	"data": null
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Invalid ID or event has confirmed bookings
  - `401 Unauthorized` – Missing or invalid token
  - `403 Forbidden` – Not the event owner
  - `404 Not Found` – Event not found

---

### 3. Bookings Endpoints

#### 3.1 Book Event Tickets

- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Request Body:**
  ```json
  {
  	"event_id": 1,
  	"tickets_booked": 2
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
  	"success": true,
  	"message": "Tickets booked successfully",
  	"data": {
  		"id": 1,
  		"event_id": 1,
  		"attendee_id": 2,
  		"tickets_booked": 2,
  		"total_price": "3000.00",
  		"status": "confirmed",
  		"created_at": "2026-11-15T11:15:00.000Z",
  		"updated_at": "2026-11-15T11:15:00.000Z"
  	}
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Validation failure, insufficient available seats, or event already passed
  - `401 Unauthorized` – Missing or invalid token
  - `403 Forbidden` – Organizer cannot book tickets for their own event
  - `404 Not Found` – Event not found

#### 3.2 Get User Bookings

- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Success Response (`200 OK`):**
  ```json
  {
  	"success": true,
  	"message": "Bookings retrieved successfully",
  	"data": [
  		{
  			"id": 1,
  			"event": {
  				"id": 1,
  				"title": "TypeScript Masterclass",
  				"date": "2026-12-10T10:00:00.000Z",
  				"location": "Dhaka Tech Hub"
  			},
  			"tickets_booked": 2,
  			"total_price": "3000.00",
  			"status": "confirmed",
  			"created_at": "2026-11-15T11:15:00.000Z"
  		}
  	]
  }
  ```
- **Error Responses:**
  - `401 Unauthorized` – Missing or invalid token

#### 3.3 Cancel Booking

- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (`attendee` or `organizer` who owns the booking)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Success Response (`200 OK`):**
  ```json
  {
  	"success": true,
  	"message": "Booking cancelled successfully",
  	"data": {
  		"id": 1,
  		"event_id": 1,
  		"attendee_id": 2,
  		"tickets_booked": 2,
  		"total_price": "3000.00",
  		"status": "cancelled",
  		"created_at": "2026-11-15T11:15:00.000Z",
  		"updated_at": "2026-11-15T12:00:00.000Z"
  	}
  }
  ```
- **Error Responses:**
  - `400 Bad Request` – Invalid booking ID or event has already started
  - `401 Unauthorized` – Missing or invalid token
  - `403 Forbidden` – Booking belongs to another user
  - `404 Not Found` – Booking not found
  - `409 Conflict` – Booking is already cancelled
