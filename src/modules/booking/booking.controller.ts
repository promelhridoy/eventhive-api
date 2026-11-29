import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";
import { AppError } from "../../utils/AppError";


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

const getMyBookings = async (req: Request, res: Response) => {
  const attendeeId = req.user!.id;
  const result = await bookingService.getMyBookings(attendeeId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: result,
  });
};

const cancelBooking = async (req: Request, res: Response) => {
  const bookingId = Number(req.params.id);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError(400, "Invalid booking ID");
  }

  const attendeeId = req.user!.id;
  const result = await bookingService.cancelBooking(bookingId, attendeeId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Booking cancelled successfully",
    data: result,
  });
};

export const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking
}