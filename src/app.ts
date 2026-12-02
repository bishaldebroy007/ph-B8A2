/// <reference path="./types/express.d.ts" />
import express, { Application, Request, Response } from "express";
import { errorHandler } from "./middleware/error.middleware.js";
import authRoutes from "./modules/auth/auth.route.js";
import bookingRoutes from "./modules/booking/booking.route.js";
import eventRoutes from "./modules/event/event.route.js";

const app: Application = express();

app.use(express.json());

// Health check
app.get("/", (_req: Request, res: Response) => {
	res.status(200).json({
		success: true,
		message: "EventHive API is running",
	});
});

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

// 404 Not Found Handler
app.use((_req: Request, res: Response) => {
	res.status(404).json({
		success: false,
		message: "Route not found",
	});
});

// Central Error Handler
app.use(errorHandler);

export default app;
