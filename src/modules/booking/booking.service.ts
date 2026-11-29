import type { IBooking, ICreateBookingPayload } from "./booking.interface";
import { bookingRepository } from "./booking.repository";

const createBooking = async (
  attendeeId: number,
  payload: ICreateBookingPayload
): Promise<IBooking> => {
  return await bookingRepository.createBooking(attendeeId, payload);
};

export const bookingService = {
  createBooking,
};