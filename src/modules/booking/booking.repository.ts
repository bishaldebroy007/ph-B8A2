import { PoolClient } from "pg";
import { pool } from "../../config/db.js";

export type BookingStatus = "confirmed" | "cancelled";

export interface BookingRow {
	id: number;
	event_id: number;
	attendee_id: number;
	tickets_booked: number;
	total_price: string;
	status: BookingStatus;
	created_at: string | Date;
	updated_at: string | Date;
}

export interface EventForBookingRow {
	id: number;
	date: string | Date;
	available_seats: number;
	price: string;
	organizer_id: number;
}

export interface BookingWithEventRow {
	id: number;
	event_id: number;
	event_title: string;
	event_date: string | Date;
	event_location: string;
	tickets_booked: number;
	total_price: string;
	status: BookingStatus;
	created_at: string | Date;
}

export interface UserBookingResponse {
	id: number;
	event: {
		id: number;
		title: string;
		date: string | Date;
		location: string;
	};
	tickets_booked: number;
	total_price: string;
	status: BookingStatus;
	created_at: string | Date;
}

export interface BookingWithEventDateRow extends BookingRow {
	event_date: string | Date;
}

export class BookingRepository {
	async findEventForBooking(
		client: PoolClient,
		eventId: number
	): Promise<EventForBookingRow | null> {
		const query = `
			SELECT id, date, available_seats, price, organizer_id
			FROM events
			WHERE id = $1
			FOR UPDATE;
		`;
		const result = await client.query<EventForBookingRow>(query, [eventId]);
		return result.rows[0] || null;
	}

	async decrementEventSeats(
		client: PoolClient,
		eventId: number,
		tickets: number
	): Promise<void> {
		const query = `
			UPDATE events
			SET available_seats = available_seats - $1,
				updated_at = CURRENT_TIMESTAMP
			WHERE id = $2;
		`;
		await client.query(query, [tickets, eventId]);
	}

	async incrementEventSeats(
		client: PoolClient,
		eventId: number,
		tickets: number
	): Promise<void> {
		const query = `
			UPDATE events
			SET available_seats = available_seats + $1,
				updated_at = CURRENT_TIMESTAMP
			WHERE id = $2;
		`;
		await client.query(query, [tickets, eventId]);
	}

	async createBooking(
		client: PoolClient,
		data: {
			event_id: number;
			attendee_id: number;
			tickets_booked: number;
			total_price: string;
		}
	): Promise<BookingRow> {
		const query = `
			INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
			VALUES ($1, $2, $3, $4, 'confirmed')
			RETURNING
				id,
				event_id,
				attendee_id,
				tickets_booked,
				total_price,
				status,
				created_at,
				updated_at;
		`;
		const result = await client.query<BookingRow>(query, [
			data.event_id,
			data.attendee_id,
			data.tickets_booked,
			data.total_price,
		]);
		return result.rows[0];
	}

	async findBookingsByUserId(userId: number): Promise<UserBookingResponse[]> {
		const query = `
			SELECT
				b.id,
				b.event_id,
				e.title AS event_title,
				e.date AS event_date,
				e.location AS event_location,
				b.tickets_booked,
				b.total_price,
				b.status,
				b.created_at
			FROM bookings b
			JOIN events e ON b.event_id = e.id
			WHERE b.attendee_id = $1
			ORDER BY b.created_at DESC, b.id DESC;
		`;
		const result = await pool.query<BookingWithEventRow>(query, [userId]);

		return result.rows.map((row) => ({
			id: row.id,
			event: {
				id: row.event_id,
				title: row.event_title,
				date: row.event_date,
				location: row.event_location,
			},
			tickets_booked: row.tickets_booked,
			total_price: row.total_price,
			status: row.status,
			created_at: row.created_at,
		}));
	}

	async findBookingWithEventDateById(
		client: PoolClient,
		bookingId: number
	): Promise<BookingWithEventDateRow | null> {
		const query = `
			SELECT
				b.id,
				b.event_id,
				b.attendee_id,
				b.tickets_booked,
				b.total_price,
				b.status,
				b.created_at,
				b.updated_at,
				e.date AS event_date
			FROM bookings b
			JOIN events e ON b.event_id = e.id
			WHERE b.id = $1
			FOR UPDATE OF b;
		`;
		const result = await client.query<BookingWithEventDateRow>(query, [bookingId]);
		return result.rows[0] || null;
	}

	async cancelBooking(client: PoolClient, bookingId: number): Promise<BookingRow> {
		const query = `
			UPDATE bookings
			SET status = 'cancelled',
				updated_at = CURRENT_TIMESTAMP
			WHERE id = $1
			RETURNING
				id,
				event_id,
				attendee_id,
				tickets_booked,
				total_price,
				status,
				created_at,
				updated_at;
		`;
		const result = await client.query<BookingRow>(query, [bookingId]);
		return result.rows[0];
	}
}

export const bookingRepository = new BookingRepository();
