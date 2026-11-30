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
				ORDER BY created_at DESC;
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
			ORDER BY created_at DESC;
		`;
		const result = await pool.query<EventRow>(query);
		return result.rows;
	}
}

export const eventRepository = new EventRepository();
