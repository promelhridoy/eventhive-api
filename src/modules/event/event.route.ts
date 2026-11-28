import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { validateRequest } from "../../middleware/validate.middleware";
import { eventValidation } from "./event.validation";
import { eventController } from "./event.controller";

const router = Router();

router.post(
  "/",
  auth("organizer"),
  validateRequest(eventValidation.createEventSchema),
  eventController.createEvent
);

router.get("/", eventController.getAllEvents);

export const eventRoutes = router;