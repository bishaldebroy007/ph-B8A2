import { NextFunction, Request, Response } from "express";
import { ZodError, ZodTypeAny } from "zod";
import { AppError } from "../utils/appError.js";

interface ValidationSchema {
	body?: ZodTypeAny;
	query?: ZodTypeAny;
	params?: ZodTypeAny;
}

export const validateRequest = (schema: ValidationSchema) => {
	return (req: Request, _res: Response, next: NextFunction): void => {
		try {
			if (schema.params) {
				schema.params.parse(req.params);
			}
			if (schema.query) {
				schema.query.parse(req.query);
			}
			if (schema.body) {
				req.body = schema.body.parse(req.body ?? {});
			}
			next();
		} catch (error) {
			if (error instanceof ZodError) {
				const errorDetails = error.issues.map((issue) => ({
					field: issue.path.join(".") || "unknown",
					message: issue.message,
				}));
				next(new AppError("Validation Error", 400, errorDetails));
			} else {
				next(error);
			}
		}
	};
};
