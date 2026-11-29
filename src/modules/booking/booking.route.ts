import { Router } from "express";
import { bookingValidation } from "./booking.validation";
import { validateRequest } from "../../middleware/validate.middleware";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();

//* Protected Route
router.post(
  "/",
  auth("attendee", "organizer"),
  validateRequest(bookingValidation.createBookingSchema),
  bookingController.createBooking
);

router.get(
  "/",
  auth("attendee", "organizer"),
  bookingController.getMyBookings
);

export const bookingRoutes = router;