import { AppError } from "../../utils/AppError";
import { ISignupPayload } from "./auth.interface";
import bcrypt from "bcrypt";
import { authRepository } from "./auth.repository";

const signUpUser = async (payload: ISignupPayload) => {
    const existingUser = await authRepository.findUserByEmail(payload.email);

if (existingUser) {
    throw new AppError(409, "Email already exists");
}

const hashedPassword = await bcrypt.hash(payload.password, 10);

const newUser = await authRepository.createUserIntoDB({
    ...payload,
    password: hashedPassword,
    role: payload.role ?? "attendee",
  });

 
  return newUser;
}

export const authService = {
    signUpUser
}