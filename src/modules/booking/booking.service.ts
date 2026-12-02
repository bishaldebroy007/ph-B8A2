import { AppError } from "../../utils/appError.js";
import { withTransaction } from "../../utils/transaction.js";
import {
	bookingRepository,
	BookingRow,
	UserBookingResponse,
} from "./booking.repository.js";
import { CreateBookingInput } from "./booking.validation.js";

export class BookingService {
	async bookTickets(
		input: CreateBookingInput,
		userId: number
	): Promise<BookingRow> {
		return await withTransaction(async (client) => {
			const event = await bookingRepository.findEventForBooking(
				client,
				input.event_id
			);

			if (!event) {
				throw new AppError("Event not found", 404);
			}

			if (event.organizer_id === userId) {
				throw new AppError("Organizers cannot book tickets for their own events", 403);
			}

			if (new Date(event.date).getTime() <= Date.now()) {
				throw new AppError("Cannot book tickets for an event that has already passed", 400);
			}

			if (event.available_seats < input.tickets_booked) {
				throw new AppError("Insufficient available seats for this event", 400);
			}

			const priceInCents = Math.round(Number(event.price) * 100);
			const totalPrice = ((priceInCents * input.tickets_booked) / 100).toFixed(2);

			await bookingRepository.decrementEventSeats(
				client,
				input.event_id,
				input.tickets_booked
			);

			return await bookingRepository.createBooking(client, {
				event_id: input.event_id,
				attendee_id: userId,
				tickets_booked: input.tickets_booked,
				total_price: totalPrice,
			});
		});
	}

	async getUserBookings(userId: number): Promise<UserBookingResponse[]> {
		return await bookingRepository.findBookingsByUserId(userId);
	}

	async cancelBooking(bookingId: number, userId: number): Promise<BookingRow> {
		return await withTransaction(async (client) => {
			const booking = await bookingRepository.findBookingWithEventDateById(
				client,
				bookingId
			);

			if (!booking) {
				throw new AppError("Booking not found", 404);
			}

			if (booking.attendee_id !== userId) {
				throw new AppError("Forbidden: You are not authorized to cancel this booking", 403);
			}

			if (booking.status === "cancelled") {
				throw new AppError("Booking is already cancelled", 409);
			}

			if (new Date(booking.event_date).getTime() <= Date.now()) {
				throw new AppError("Cannot cancel booking after the event has started", 400);
			}

			await bookingRepository.incrementEventSeats(
				client,
				booking.event_id,
				booking.tickets_booked
			);

			return await bookingRepository.cancelBooking(client, bookingId);
		});
	}
}

export const bookingService = new BookingService();
