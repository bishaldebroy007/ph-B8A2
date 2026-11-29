import app from "./app.js";
import "./config/db.js";
import { ENV } from "./config/env.js";

const server = app.listen(ENV.PORT, () => {
	console.log(`Server is running on port ${ENV.PORT}`);
});

process.on("SIGTERM", () => {
	server.close(() => {
		console.log("Process terminated");
	});
});
