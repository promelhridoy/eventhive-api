import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";


const signUpUser = async (req: Request, res: Response) => {
    
        const result = await authService.signUpUser(req.body);

        sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "User login successfully!",
        data: result,
        })
}

const loginUser = async (req: Request, res: Response) => {
  const result = await authService.loginUser(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "User logged in successfully",
    data: result,
  });
};

export const authController = {
    signUpUser,
    loginUser,
}