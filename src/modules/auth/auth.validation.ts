import { z } from "zod";

const signupSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(1, "Name cannot be empty"),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .pipe(z.email("Invalid email format")),
  password: z
    .string({ error: "Password is required" })
    .min(6, "Password must be at least 6 characters long"),
  role: z
    .enum(["attendee", "organizer"], {
      error: "Role must be either 'attendee' or 'organizer'",
    })
    .default("attendee"),
});

const loginSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .pipe(z.email("Invalid email format")),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required"),
});

export const authValidation = {
    signupSchema,
    loginSchema,
}