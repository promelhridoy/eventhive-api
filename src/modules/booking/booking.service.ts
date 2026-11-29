import type { IBooking, IBookingWithEvent, ICreateBookingPayload } from "./booking.interface";
import { bookingRepository } from "./booking.repository";

const createBooking = async (
  attendeeId: number,
  payload: ICreateBookingPayload
): Promise<IBooking> => {
  return await bookingRepository.createBooking(attendeeId, payload);
};

const getMyBookings = async (attendeeId: number): Promise<IBookingWithEvent[]> => {
  return await bookingRepository.getMyBookings(attendeeId);
};

export const bookingService = {
  createBooking,
  getMyBookings
};