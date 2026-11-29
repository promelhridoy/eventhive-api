import { z } from "zod";

const createEventSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(3, "Title must be at least 3 characters"),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(10, "Description must be at least 10 characters"),
  category: z
    .string({ error: "Category is required" })
    .trim()
    .min(2, "Category is required"),
  date: z
    .string({ error: "Event date is required" })
    .refine((val) => !isNaN(Date.parse(val)), {
      message: "Invalid date format (use ISO string, e.g. 2026-12-25T10:00:00Z)",
    }),
  location: z
    .string({ error: "Location is required" })
    .trim()
    .min(2, "Location is required"),
  total_seats: z
    .number({ error: "Total seats must be a number" })
    .int("Total seats must be an integer")
    .positive("Total seats must be greater than 0"),
  price: z
    .number({ error: "Price must be a number" })
    .min(0, "Price must be 0 or greater"),
});

const updateEventSchema = createEventSchema
.partial()
.refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const eventValidation = {
  createEventSchema,
  updateEventSchema,
};