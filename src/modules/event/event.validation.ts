import { z } from "zod";

const MAX_PG_INT = 2_147_483_647;
const MAX_PRICE = 99_999_999.99;
const ISO_DATE_REGEX =
	/^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

const isValidIsoDate = (val: string): boolean => {
	if (!ISO_DATE_REGEX.test(val)) {
		return false;
	}
	return !Number.isNaN(Date.parse(val));
};

export const createEventSchema = z.object({
	title: z.string().trim().min(1, "Title is required"),
	description: z.string().trim().min(1, "Description is required"),
	category: z.string().trim().min(1, "Category is required"),
	date: z.string().trim().refine(isValidIsoDate, {
		message: "Invalid date format, expected ISO datetime string",
	}),
	location: z.string().trim().min(1, "Location is required"),
	total_seats: z
		.number()
		.int("Total seats must be an integer")
		.positive("Total seats must be greater than 0")
		.max(MAX_PG_INT, "Total seats exceeds maximum allowed value"),
	price: z
		.number()
		.min(0, "Price must be 0 or greater")
		.max(MAX_PRICE, "Price exceeds maximum allowed value"),
});

export const getEventsQuerySchema = z.object({
	search: z.string().optional(),
});

export const eventIdParamSchema = z.object({
	id: z
		.string()
		.regex(/^[1-9]\d*$/, "Invalid event ID")
		.refine((val) => Number(val) <= MAX_PG_INT, {
			message: "Invalid event ID",
		}),
});

export const updateEventSchema = z
	.object({
		title: z.string().trim().min(1, "Title cannot be empty").optional(),
		description: z.string().trim().min(1, "Description cannot be empty").optional(),
		category: z.string().trim().min(1, "Category cannot be empty").optional(),
		date: z
			.string()
			.trim()
			.refine(isValidIsoDate, {
				message: "Invalid date format, expected ISO datetime string",
			})
			.optional(),
		location: z.string().trim().min(1, "Location cannot be empty").optional(),
		total_seats: z
			.number()
			.int("Total seats must be an integer")
			.positive("Total seats must be greater than 0")
			.max(MAX_PG_INT, "Total seats exceeds maximum allowed value")
			.optional(),
		price: z
			.number()
			.min(0, "Price must be 0 or greater")
			.max(MAX_PRICE, "Price exceeds maximum allowed value")
			.optional(),
	})
	.refine((data) => Object.values(data).some((val) => val !== undefined), {
		message: "At least one field must be provided for update",
	});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type GetEventsQueryInput = z.infer<typeof getEventsQuerySchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
