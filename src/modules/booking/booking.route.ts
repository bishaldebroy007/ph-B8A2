import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";
import { validateRequest } from "../../middleware/validate.middleware.js";
import { bookingController } from "./booking.controller.js";
import { bookingIdParamSchema, createBookingSchema } from "./booking.validation.js";

const router = Router();

router.post(
	"/",
	authenticate,
	authorize("attendee", "organizer"),
	validateRequest({ body: createBookingSchema }),
	bookingController.bookTickets.bind(bookingController)
);

router.get(
	"/",
	authenticate,
	authorize("attendee", "organizer"),
	bookingController.getUserBookings.bind(bookingController)
);

router.patch(
	"/:id/cancel",
	authenticate,
	authorize("attendee", "organizer"),
	validateRequest({ params: bookingIdParamSchema }),
	bookingController.cancelBooking.bind(bookingController)
);

export default router;
