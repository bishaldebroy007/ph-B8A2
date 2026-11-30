import { pool } from "../../config/db.js";
import { UserRole } from "../../types/auth.types.js";

export interface UserRow {
	id: number;
	name: string;
	email: string;
	password: string;
	role: UserRole;
	created_at: string | Date;
	updated_at: string | Date;
}

export type UserWithoutPassword = Omit<UserRow, "password">;

export class AuthRepository {
	async findByEmail(email: string): Promise<UserRow | null> {
		const query = `
			SELECT id, name, email, password, role, created_at, updated_at
			FROM users
			WHERE email = $1;
		`;
		const result = await pool.query<UserRow>(query, [email]);
		return result.rows[0] || null;
	}

	async createUser(data: {
		name: string;
		email: string;
		passwordHash: string;
		role: UserRole;
	}): Promise<UserWithoutPassword> {
		const query = `
			INSERT INTO users (name, email, password, role)
			VALUES ($1, $2, $3, $4)
			RETURNING id, name, email, role, created_at, updated_at;
		`;
		const result = await pool.query<UserWithoutPassword>(query, [
			data.name,
			data.email,
			data.passwordHash,
			data.role,
		]);
		return result.rows[0];
	}
}

export const authRepository = new AuthRepository();
