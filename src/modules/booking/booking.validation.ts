import { z } from "zod";

const createBookingSchema = z.object({
  event_id: z.number().int().positive("Event ID must be a positive integer"),
  tickets_booked: z
    .number()
    .int()
    .positive("At least 1 ticket must be booked"),
});

export const bookingValidation = {
  createBookingSchema,
};