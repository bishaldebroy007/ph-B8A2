import app from "./app.js";
import { pool } from "./config/db.js";
import { ENV } from "./config/env.js";

const server = app.listen(ENV.PORT, () => {
	console.log(`Server is running on port ${ENV.PORT}`);
});

const shutdown = (): void => {
	server.close(async () => {
		await pool.end();
		console.log("Process terminated");
		process.exit(0);
	});
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
