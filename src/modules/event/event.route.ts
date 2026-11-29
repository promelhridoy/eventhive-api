import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { validateRequest } from "../../middleware/validate.middleware";
import { eventValidation } from "./event.validation";
import { eventController } from "./event.controller";

const router = Router();

//* Public route

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

//* Protected Route
router.post(
  "/",
  auth("organizer"),
  validateRequest(eventValidation.createEventSchema),
  eventController.createEvent
);

router.patch(
  "/:id",
  auth("organizer"),
  validateRequest(eventValidation.updateEventSchema),
  eventController.updateEvent
);

router.delete(
  "/:id",
  auth("organizer"),
  eventController.deleteEvent
)



export const eventRoutes = router;