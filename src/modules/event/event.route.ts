import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";
import { validateRequest } from "../../middleware/validate.middleware.js";
import { eventController } from "./event.controller.js";
import {
	createEventSchema,
	eventIdParamSchema,
	getEventsQuerySchema,
	updateEventSchema,
} from "./event.validation.js";

const router = Router();

router.post(
	"/",
	authenticate,
	authorize("organizer"),
	validateRequest({ body: createEventSchema }),
	eventController.createEvent.bind(eventController)
);

router.get(
	"/",
	validateRequest({ query: getEventsQuerySchema }),
	eventController.getAllEvents.bind(eventController)
);

router.get(
	"/:id",
	validateRequest({ params: eventIdParamSchema }),
	eventController.getEventById.bind(eventController)
);

router.patch(
	"/:id",
	authenticate,
	authorize("organizer"),
	validateRequest({ params: eventIdParamSchema, body: updateEventSchema }),
	eventController.updateEvent.bind(eventController)
);

router.delete(
	"/:id",
	authenticate,
	authorize("organizer"),
	validateRequest({ params: eventIdParamSchema }),
	eventController.deleteEvent.bind(eventController)
);

export default router;
