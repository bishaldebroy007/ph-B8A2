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

	// Malformed JSON request body
	if (
		err instanceof SyntaxError &&
		"status" in err &&
		(err as { status?: number }).status === 400
	) {
		res.status(400).json({
			success: false,
			message: "Invalid JSON payload",
		});
		return;
	}

	// PostgreSQL error codes
	if (err && typeof err === "object" && "code" in err) {
		const pgCode = (err as { code?: string }).code;

		if (pgCode === "23505") {
			const detail = (err as { detail?: string }).detail || "";
			let message = "Duplicate entry already exists";
			if (detail.includes("email")) {
				message = "Email already registered";
			}
			res.status(409).json({
				success: false,
				message,
			});
			return;
		}

		if (
			pgCode === "22P02" ||
			pgCode === "22003" ||
			pgCode === "22007" ||
			pgCode === "23514"
		) {
			res.status(400).json({
				success: false,
				message: "Invalid input data",
			});
			return;
		}
	}

	// Unexpected errors (do not leak stack trace or internal SQL details)
	console.error("Unhandled Error:", err);
	res.status(500).json({
		success: false,
		message: "Internal Server Error",
	});
};
