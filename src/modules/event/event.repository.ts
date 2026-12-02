import { PoolClient } from "pg";
import { pool } from "../../config/db.js";

export interface EventRow {
	id: number;
	title: string;
	description: string;
	category: string;
	date: string | Date;
	location: string;
	total_seats: number;
	available_seats: number;
	price: string;
	organizer_id: number;
	created_at: string | Date;
	updated_at: string | Date;
}

export interface EventWithOrganizer extends EventRow {
	organizer: {
		id: number;
		name: string;
		email: string;
	};
}

interface EventWithOrganizerJoinRow extends EventRow {
	organizer_name: string;
	organizer_email: string;
}

export interface CreateEventParams {
	title: string;
	description: string;
	category: string;
	date: string;
	location: string;
	total_seats: number;
	available_seats: number;
	price: number;
	organizer_id: number;
}

export interface UpdateEventParams {
	title?: string;
	description?: string;
	category?: string;
	date?: string;
	location?: string;
	total_seats?: number;
	available_seats?: number;
	price?: number;
}

export class EventRepository {
	async createEvent(params: CreateEventParams): Promise<EventRow> {
		const query = `
			INSERT INTO events (
				title,
				description,
				category,
				date,
				location,
				total_seats,
				available_seats,
				price,
				organizer_id
			)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
			RETURNING
				id,
				title,
				description,
				category,
				date,
				location,
				total_seats,
				available_seats,
				price,
				organizer_id,
				created_at,
				updated_at;
		`;

		const values = [
			params.title,
			params.description,
			params.category,
			params.date,
			params.location,
			params.total_seats,
			params.available_seats,
			params.price,
			params.organizer_id,
		];

		const result = await pool.query<EventRow>(query, values);
		return result.rows[0];
	}

	async findAllEvents(search?: string): Promise<EventRow[]> {
		if (search && search.trim() !== "") {
			const query = `
				SELECT
					id,
					title,
					description,
					category,
					date,
					location,
					total_seats,
					available_seats,
					price,
					organizer_id,
					created_at,
					updated_at
				FROM events
				WHERE title ILIKE $1 OR description ILIKE $1
				ORDER BY created_at DESC, id DESC;
			`;
			const pattern = `%${search.trim()}%`;
			const result = await pool.query<EventRow>(query, [pattern]);
			return result.rows;
		}

		const query = `
			SELECT
				id,
				title,
				description,
				category,
				date,
				location,
				total_seats,
				available_seats,
				price,
				organizer_id,
				created_at,
				updated_at
			FROM events
			ORDER BY created_at DESC, id DESC;
		`;
		const result = await pool.query<EventRow>(query);
		return result.rows;
	}

	async findEventByIdWithOrganizer(id: number): Promise<EventWithOrganizer | null> {
		const query = `
			SELECT
				e.id,
				e.title,
				e.description,
				e.category,
				e.date,
				e.location,
				e.total_seats,
				e.available_seats,
				e.price,
				e.organizer_id,
				e.created_at,
				e.updated_at,
				u.name AS organizer_name,
				u.email AS organizer_email
			FROM events e
			JOIN users u ON e.organizer_id = u.id
			WHERE e.id = $1;
		`;
		const result = await pool.query<EventWithOrganizerJoinRow>(query, [id]);
		const row = result.rows[0];

		if (!row) {
			return null;
		}

		return {
			id: row.id,
			title: row.title,
			description: row.description,
			category: row.category,
			date: row.date,
			location: row.location,
			total_seats: row.total_seats,
			available_seats: row.available_seats,
			price: row.price,
			organizer_id: row.organizer_id,
			organizer: {
				id: row.organizer_id,
				name: row.organizer_name,
				email: row.organizer_email,
			},
			created_at: row.created_at,
			updated_at: row.updated_at,
		};
	}

	async findEventById(id: number): Promise<EventRow | null> {
		const query = `
			SELECT
				id,
				title,
				description,
				category,
				date,
				location,
				total_seats,
				available_seats,
				price,
				organizer_id,
				created_at,
				updated_at
			FROM events
			WHERE id = $1;
		`;
		const result = await pool.query<EventRow>(query, [id]);
		return result.rows[0] || null;
	}

	async findEventByIdForUpdate(
		client: PoolClient,
		id: number
	): Promise<EventRow | null> {
		const query = `
			SELECT
				id,
				title,
				description,
				category,
				date,
				location,
				total_seats,
				available_seats,
				price,
				organizer_id,
				created_at,
				updated_at
			FROM events
			WHERE id = $1
			FOR UPDATE;
		`;
		const result = await client.query<EventRow>(query, [id]);
		return result.rows[0] || null;
	}

	async countConfirmedTicketsSold(
		eventId: number,
		client?: PoolClient
	): Promise<number> {
		const executor = client ?? pool;
		const query = `
			SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
			FROM bookings
			WHERE event_id = $1 AND status = 'confirmed';
		`;
		const result = await executor.query<{ sold: number }>(query, [eventId]);
		return result.rows[0]?.sold ?? 0;
	}

	async updateEvent(
		id: number,
		fields: UpdateEventParams,
		client?: PoolClient
	): Promise<EventRow> {
		const executor = client ?? pool;
		const allowedKeys: (keyof UpdateEventParams)[] = [
			"title",
			"description",
			"category",
			"date",
			"location",
			"total_seats",
			"available_seats",
			"price",
		];

		const setClauses: string[] = [];
		const values: unknown[] = [];

		for (const key of allowedKeys) {
			const value = fields[key];
			if (value !== undefined) {
				values.push(value);
				setClauses.push(`${key} = $${values.length}`);
			}
		}

		setClauses.push("updated_at = CURRENT_TIMESTAMP");
		values.push(id);

		const query = `
			UPDATE events
			SET ${setClauses.join(", ")}
			WHERE id = $${values.length}
			RETURNING
				id,
				title,
				description,
				category,
				date,
				location,
				total_seats,
				available_seats,
				price,
				organizer_id,
				created_at,
				updated_at;
		`;

		const result = await executor.query<EventRow>(query, values);
		return result.rows[0];
	}

	async hasConfirmedBookings(
		eventId: number,
		client?: PoolClient
	): Promise<boolean> {
		const executor = client ?? pool;
		const query = `
			SELECT EXISTS(
				SELECT 1
				FROM bookings
				WHERE event_id = $1 AND status = 'confirmed'
			) AS exists;
		`;
		const result = await executor.query<{ exists: boolean }>(query, [eventId]);
		return result.rows[0]?.exists ?? false;
	}

	async deleteEvent(id: number, client?: PoolClient): Promise<void> {
		const executor = client ?? pool;
		const query = `DELETE FROM events WHERE id = $1;`;
		await executor.query(query, [id]);
	}
}

export const eventRepository = new EventRepository();
