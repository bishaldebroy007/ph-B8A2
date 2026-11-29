import { Pool } from "pg";
import { ENV } from "./env.js";

export const pool = new Pool({
	connectionString: ENV.DATABASE_URL,
});

// TEST CONNECTION
pool.connect((err, client, release) => {
	if (err) {
		console.log("Error acquring client", err.stack);
	} else {
		console.log("Connected to PostgreSQL DB");
		release();
	}
});
