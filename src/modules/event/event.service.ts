import { AppError } from "../../utils/appError.js";
import {
	eventRepository,
	EventRow,
	EventWithOrganizer,
	UpdateEventParams,
} from "./event.repository.js";
import { CreateEventInput, UpdateEventInput } from "./event.validation.js";

export class EventService {
	async createEvent(input: CreateEventInput, organizerId: number): Promise<EventRow> {
		const newEvent = await eventRepository.createEvent({
			title: input.title,
			description: input.description,
			category: input.category,
			date: input.date,
			location: input.location,
			total_seats: input.total_seats,
			available_seats: input.total_seats,
			price: input.price,
			organizer_id: organizerId,
		});

		return newEvent;
	}

	async getAllEvents(search?: string): Promise<EventRow[]> {
		const events = await eventRepository.findAllEvents(search);
		return events;
	}

	async getEventById(id: number): Promise<EventWithOrganizer> {
		const event = await eventRepository.findEventByIdWithOrganizer(id);
		if (!event) {
			throw new AppError("Event not found", 404);
		}
		return event;
	}

	async updateEvent(id: number, userId: number, input: UpdateEventInput): Promise<EventRow> {
		const event = await eventRepository.findEventById(id);
		if (!event) {
			throw new AppError("Event not found", 404);
		}

		if (event.organizer_id !== userId) {
			throw new AppError("Forbidden: You are not authorized to update this event", 403);
		}

		const updateFields: UpdateEventParams = { ...input };

		if (input.total_seats !== undefined) {
			const soldTickets = await eventRepository.countConfirmedTicketsSold(id);
			const newAvailableSeats = input.total_seats - soldTickets;

			if (newAvailableSeats < 0) {
				throw new AppError(
					"Total seats cannot be less than tickets already sold",
					400
				);
			}

			updateFields.available_seats = newAvailableSeats;
		}

		return await eventRepository.updateEvent(id, updateFields);
	}

	async deleteEvent(id: number, userId: number): Promise<void> {
		const event = await eventRepository.findEventById(id);
		if (!event) {
			throw new AppError("Event not found", 404);
		}

		if (event.organizer_id !== userId) {
			throw new AppError("Forbidden: You are not authorized to delete this event", 403);
		}

		const hasConfirmed = await eventRepository.hasConfirmedBookings(id);
		if (hasConfirmed) {
			throw new AppError("Cannot delete event with confirmed bookings", 400);
		}

		await eventRepository.deleteEvent(id);
	}
}

export const eventService = new EventService();
