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

const cancelBooking = async (
  bookingId: number,
  attendeeId: number
): Promise<IBooking> => {
  return await bookingRepository.cancelBooking(bookingId, attendeeId);
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};