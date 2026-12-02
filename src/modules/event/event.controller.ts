import { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/appError.js";
import { sendSuccessResponse } from "../../utils/response.js";
import { eventService } from "./event.service.js";

export class EventController {
	async createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user || !req.user.id) {
				throw new AppError("Unauthorized", 401);
			}

			const event = await eventService.createEvent(req.body, req.user.id);
			sendSuccessResponse(res, {
				statusCode: 201,
				message: "Event created successfully",
				data: event,
			});
		} catch (error) {
			next(error);
		}
	}

	async getAllEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			const search = typeof req.query.search === "string" ? req.query.search : undefined;
			const events = await eventService.getAllEvents(search);
			sendSuccessResponse(res, {
				statusCode: 200,
				message: "Events retrieved successfully",
				data: events,
			});
		} catch (error) {
			next(error);
		}
	}

	async getEventById(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			const id = Number(req.params.id);
			const event = await eventService.getEventById(id);
			sendSuccessResponse(res, {
				statusCode: 200,
				message: "Event retrieved successfully",
				data: event,
			});
		} catch (error) {
			next(error);
		}
	}

	async updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user || !req.user.id) {
				throw new AppError("Unauthorized", 401);
			}

			const id = Number(req.params.id);
			const updatedEvent = await eventService.updateEvent(id, req.user.id, req.body);
			sendSuccessResponse(res, {
				statusCode: 200,
				message: "Event updated successfully",
				data: updatedEvent,
			});
		} catch (error) {
			next(error);
		}
	}

	async deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user || !req.user.id) {
				throw new AppError("Unauthorized", 401);
			}

			const id = Number(req.params.id);
			await eventService.deleteEvent(id, req.user.id);
			sendSuccessResponse(res, {
				statusCode: 200,
				message: "Event deleted successfully",
				data: null,
			});
		} catch (error) {
			next(error);
		}
	}
}

export const eventController = new EventController();
