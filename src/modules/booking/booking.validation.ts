import { z } from "zod";

const MAX_PG_INT = 2_147_483_647;

export const createBookingSchema = z.object({
	event_id: z
		.number()
		.int("Event ID must be an integer")
		.positive("Event ID must be a positive integer")
		.max(MAX_PG_INT, "Invalid event ID"),
	tickets_booked: z
		.number()
		.int("Tickets booked must be an integer")
		.positive("Must be at least 1")
		.max(MAX_PG_INT, "Tickets booked exceeds maximum allowed value"),
});

export const bookingIdParamSchema = z.object({
	id: z
		.string()
		.regex(/^[1-9]\d*$/, "Invalid booking ID")
		.refine((val) => Number(val) <= MAX_PG_INT, {
			message: "Invalid booking ID",
		}),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
