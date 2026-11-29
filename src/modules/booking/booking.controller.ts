import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";


const createBooking = async (req: Request, res: Response) => {
  const attendeeId = req.user!.id;
  const result = await bookingService.createBooking(attendeeId, req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: result,
  });
};

export const bookingController = {
    createBooking,
}