import { Response } from "express";

interface SuccessResponseOptions<T> {
	statusCode?: number;
	message: string;
	data?: T;
}

export const sendSuccessResponse = <T>(
	res: Response,
	{ statusCode = 200, message, data }: SuccessResponseOptions<T>
): void => {
	res.status(statusCode).json({
		success: true,
		message,
		data: data !== undefined ? data : null,
	});
};
