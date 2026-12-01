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
}

export const eventRepository = new EventRepository();
