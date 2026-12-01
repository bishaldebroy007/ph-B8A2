import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/appError.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
	if (err instanceof AppError) {
		res.status(err.statusCode).json({
			success: false,
			message: err.message,
			...(err.errors && err.errors.length > 0 ? { errors: err.errors } : {}),
		});
		return;
	}

	if (err instanceof ZodError) {
		res.status(400).json({
			success: false,
			message: "Validation Error",
			errors: err.issues.map((issue) => ({
				field: issue.path.join(".") || "unknown",
				message: issue.message,
			})), // 400 -> Will not process the request (probably a client error)
		});
		return;
	}

	// PostgreSQL duplicate key error
	if (err && typeof err === "object" && "code" in err && err.code === "23505") {
		const detail = (err as { detail?: string }).detail || "";
		let message = "Duplicate entry already exists";
		if (detail.includes("email")) {
			message = "Email already registered";
		}
		res.status(409).json({
			success: false,
			message,
		}); // 409 -> Conflict
		return;
	}

	// Unexpected errors (do not leak stack trace or internal SQL details)
	console.error("Unhandled Error:", err);
	res.status(500).json({
		success: false,
		message: "Internal Server Error",
	});
};
