import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";
import { AppError } from "../utils/appError.js";
import { AuthUser, UserRole } from "../types/auth.types.js";

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
	const authHeader = req.headers.authorization;
	if (!authHeader) {
		return next(new AppError("Missing authorization token", 401));
	}

	let token = authHeader.trim();
	if (token.startsWith("Bearer ")) {
		token = token.slice(7).trim();
	}

	if (!token) {
		return next(new AppError("Invalid authorization token", 401));
	}

	try {
		const decoded = jwt.verify(token, ENV.JWT_SECRET) as AuthUser;
		if (!decoded || !decoded.id || !decoded.role) {
			return next(new AppError("Invalid token payload", 401)); // 401 -> Unauthorized
		}
		req.user = {
			id: Number(decoded.id),
			role: decoded.role,
		};
		next();
	} catch (error) {
		return next(new AppError("Invalid or expired token", 401));
	}
};

export const authorize = (...allowedRoles: UserRole[]) => {
	return (req: Request, _res: Response, next: NextFunction): void => {
		if (!req.user) {
			return next(new AppError("Unauthorized", 401));
		}

		if (!allowedRoles.includes(req.user.role)) {
			return next(new AppError("Forbidden: Insufficient permissions", 403));
		}

		next();
	};
};
