import { NextFunction, Request, Response } from "express";
import { sendSuccessResponse } from "../../utils/response.js";
import { authService } from "./auth.service.js";

export class AuthController {
	async signup(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			const user = await authService.signup(req.body);
			sendSuccessResponse(res, {
				statusCode: 201,
				message: "User registered successfully",
				data: user,
			});
		} catch (error) {
			next(error);
		}
	}

	async login(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			const result = await authService.login(req.body);
			sendSuccessResponse(res, {
				statusCode: 200,
				message: "Login successful",
				data: result,
			});
		} catch (error) {
			next(error);
		}
	}
}

export const authController = new AuthController();
