import { AppError } from "../../utils/appError.js";
import { eventRepository, EventRow, EventWithOrganizer } from "./event.repository.js";
import { CreateEventInput } from "./event.validation.js";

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
}

export const eventService = new EventService();
