export type UserRole = "attendee" | "organizer";

export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role?: UserRole | undefined;
}

export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface ILoginPayload {
  email: string;
  password: string;
}