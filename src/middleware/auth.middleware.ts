import type { NextFunction, Request, Response } from "express";
import jwt, { type Secret } from "jsonwebtoken";
import type { IAuthUser } from "../types/express";
import { AppError } from "../utils/AppError";
import { pool } from "../config/db";
import env from "../config/env";

const auth = (...roles: Array<"attendee" | "organizer">) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    
    //* 1->  Check if the token exist 

    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError(401, "Unauthorized access!");
    }

    const token = authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : authHeader.trim();

    if (!token) {
      throw new AppError(401, "Unauthorized access!");
    }

    //* 2-> Verify Token

    let decoded: IAuthUser;
    try {
      decoded = jwt.verify(token, env.jwt_secret as Secret) as IAuthUser;
    } catch {
      throw new AppError(401, "Invalid or expired token!");
    }

    //* 3-> Check if the user exists

    const userResult = await pool.query(
      `SELECT id, email, role FROM users WHERE id = $1`,
      [decoded.id]
    );

    if (userResult.rowCount === 0) {
      throw new AppError(401, "User no longer exists!");
    }

    const user = userResult.rows[0];

    if (roles.length > 0 && !roles.includes(user.role)) {
      throw new AppError(403, "Forbidden: You do not have permission!");
    }

    req.user = user;
    next();
  };
};

export default auth;