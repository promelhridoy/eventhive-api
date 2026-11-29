import { Router } from "express";
import { bookingValidation } from "./booking.validation";
import { validateRequest } from "../../middleware/validate.middleware";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();


router.post(
  "/",
  auth("attendee", "organizer"),
  validateRequest(bookingValidation.createBookingSchema),
  bookingController.createBooking
);

export const bookingRoutes = router;