import type { JwtPayload } from "jsonwebtoken";

export interface IAuthUser extends JwtPayload {
  id: number;
  email: string;
  role: "attendee" | "organizer";
}

declare global {
  namespace Express {
    interface Request {
      user?: IAuthUser;
    }
  }
}