import { AppError } from "../../utils/AppError";
import { ILoginPayload, ISignupPayload } from "./auth.interface";
import bcrypt from "bcrypt";
import { authRepository } from "./auth.repository";
import jwt, { Secret, SignOptions,   } from "jsonwebtoken";
import env from "../../config/env";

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

const loginUser = async (payload: ILoginPayload) => {
  const user = await authRepository.findUserByEmail(payload.email);

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  
  const signOptions: SignOptions = {
  expiresIn: env.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
};

const accessToken = jwt.sign(
  { id: user.id, role: user.role },
  env.jwt_secret as Secret,
  signOptions
);

  const { password: _password, ...userWithoutPassword } = user;

  return {
    token: accessToken,
    user: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  },
  };
};

export const authService = {
    signUpUser,
    loginUser
}