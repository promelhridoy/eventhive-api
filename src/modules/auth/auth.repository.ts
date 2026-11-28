import { pool } from "../../config/db";
import { ISignupPayload, IUser } from "./auth.interface";

const findUserByEmail = async (email: string): Promise<IUser | null> => {
  const result = await pool.query<IUser>(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );
  return result.rows[0] ?? null;
};

const createUserIntoDB = async (
  payload: ISignupPayload
): Promise<Omit<IUser, "password">> => {
  const { name, email, password, role = "attendee" } = payload;

  const result = await pool.query<Omit<IUser, "password">>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, password, role]
  );

  return result.rows[0]!;
};

export const authRepository = {
  findUserByEmail,
  createUserIntoDB,
};