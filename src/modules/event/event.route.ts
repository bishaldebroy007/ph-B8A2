import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";
import { validateRequest } from "../../middleware/validate.middleware.js";
import { eventController } from "./event.controller.js";
import { createEventSchema, eventIdParamSchema, getEventsQuerySchema } from "./event.validation.js";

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

export default router;
