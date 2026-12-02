import { Pool } from "pg";
import { ENV } from "./env.js";

export const pool = new Pool({
	connectionString: ENV.DATABASE_URL,
});

pool.on("error", (err) => {
	console.error("Unexpected idle PostgreSQL client error:", err);
});

// TEST CONNECTION
pool.connect((err, _client, release) => {
	if (err) {
		console.error("Error acquiring PostgreSQL client:", err.stack);
	} else {
		console.log("Connected to PostgreSQL DB");
		release();
	}
});
