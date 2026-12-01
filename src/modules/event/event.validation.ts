import { z } from "zod";

export const createEventSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string().min(1, "Description is required"),
	category: z.string().min(1, "Category is required"),
	date: z.string().refine((val) => !isNaN(Date.parse(val)), {
		message: "Invalid date format, expected ISO datetime string",
	}),
	location: z.string().min(1, "Location is required"),
	total_seats: z.number().int("Total seats must be an integer").positive("Total seats must be greater than 0"),
	price: z.number().min(0, "Price must be 0 or greater"),
});

export const getEventsQuerySchema = z.object({
	search: z.string().optional(),
});

export const eventIdParamSchema = z.object({
	id: z.string().regex(/^[1-9]\d*$/, "Invalid event ID"),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type GetEventsQueryInput = z.infer<typeof getEventsQuerySchema>;
