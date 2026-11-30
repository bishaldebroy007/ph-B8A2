import { NextFunction, Request, Response } from "express";
import { ZodTypeAny, ZodError } from "zod";
import { AppError } from "../utils/appError.js";

interface ValidationSchema {
	body?: ZodTypeAny;
	query?: ZodTypeAny;
	params?: ZodTypeAny;
}

export const validateRequest = (schema: ValidationSchema) => {
	return (req: Request, _res: Response, next: NextFunction): void => {
		try {
			if (schema.body) {
				req.body = schema.body.parse(req.body);
			}
			if (schema.query) {
				req.query = schema.query.parse(req.query) as any;
			}
			if (schema.params) {
				req.params = schema.params.parse(req.params) as any;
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
