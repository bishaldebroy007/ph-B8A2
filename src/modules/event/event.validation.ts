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

export const updateEventSchema = z
	.object({
		title: z.string().min(1, "Title cannot be empty").optional(),
		description: z.string().min(1, "Description cannot be empty").optional(),
		category: z.string().min(1, "Category cannot be empty").optional(),
		date: z
			.string()
			.refine((val) => !isNaN(Date.parse(val)), {
				message: "Invalid date format, expected ISO datetime string",
			})
			.optional(),
		location: z.string().min(1, "Location cannot be empty").optional(),
		total_seats: z
			.number()
			.int("Total seats must be an integer")
			.positive("Total seats must be greater than 0")
			.optional(),
		price: z.number().min(0, "Price must be 0 or greater").optional(),
	})
	.refine((data) => Object.values(data).some((val) => val !== undefined), {
		message: "At least one field must be provided for update",
	});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type GetEventsQueryInput = z.infer<typeof getEventsQuerySchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
