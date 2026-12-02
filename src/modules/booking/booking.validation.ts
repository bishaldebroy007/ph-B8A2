import { z } from "zod";

export const createBookingSchema = z.object({
	event_id: z
		.number()
		.int("Event ID must be an integer")
		.positive("Event ID must be a positive integer"),
	tickets_booked: z
		.number()
		.int("Tickets booked must be an integer")
		.positive("Must be at least 1"),
});

export const bookingIdParamSchema = z.object({
	id: z.string().regex(/^[1-9]\d*$/, "Invalid booking ID"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
