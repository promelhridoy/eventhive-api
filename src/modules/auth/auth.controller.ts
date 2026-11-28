import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";


const signUpUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.signUpUser(req.body);

        sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "User login successfully!",
        data: result,
    });
    } catch (error: any) {
        sendResponse(res, {
        statusCode: 500,
        success: false,
        message: error?.message,
        error: error,
    });
    }
}

export const authController = {
    signUpUser,
}