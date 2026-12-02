import { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/appError.js";
import { sendSuccessResponse } from "../../utils/response.js";
import { bookingService } from "./booking.service.js";

export class BookingController {
	async bookTickets(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user || !req.user.id) {
				throw new AppError("Unauthorized", 401);
			}

			const booking = await bookingService.bookTickets(req.body, req.user.id);
			sendSuccessResponse(res, {
				statusCode: 201,
				message: "Tickets booked successfully",
				data: booking,
			});
		} catch (error) {
			next(error);
		}
	}

	async getUserBookings(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user || !req.user.id) {
				throw new AppError("Unauthorized", 401);
			}

			const bookings = await bookingService.getUserBookings(req.user.id);
			sendSuccessResponse(res, {
				statusCode: 200,
				message: "Bookings retrieved successfully",
				data: bookings,
			});
		} catch (error) {
			next(error);
		}
	}

	async cancelBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user || !req.user.id) {
				throw new AppError("Unauthorized", 401);
			}

			const id = Number(req.params.id);
			const booking = await bookingService.cancelBooking(id, req.user.id);
			sendSuccessResponse(res, {
				statusCode: 200,
				message: "Booking cancelled successfully",
				data: booking,
			});
		} catch (error) {
			next(error);
		}
	}
}

export const bookingController = new BookingController();
