import { AppError } from "../../utils/AppError";
import type { ICreateEventPayload, IEvent, IEventWithOrganizer, IUpdateEventPayload } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (
  organizerId: number,
  payload: ICreateEventPayload
): Promise<IEvent> => {
  const eventDate = new Date(payload.date);
  if (eventDate <= new Date()) {
    throw new AppError(400, "Event date must be in the future");
  }

  return await eventRepository.createEvent(organizerId, payload);
};

const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  return await eventRepository.getAllEvents(search);
};

const getEventById = async (id: number): Promise<IEventWithOrganizer> => {
  const event = await eventRepository.getEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

const updateEvent = async (
  id: number,
  organizerId: number,
  payload: IUpdateEventPayload
): Promise<IEvent> => {
  const event = await eventRepository.findEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to update this event");
  }

  if (payload.date && new Date(payload.date) <= new Date()) {
    throw new AppError(400, "Event date must be in the future");
  }

  const updatedData: IUpdateEventPayload & { available_seats?: number } = {
    ...payload,
  };

  if (payload.total_seats !== undefined) {
    const bookedSeats = await eventRepository.getConfirmedBookedSeats(id);

    if(payload.total_seats < bookedSeats) {
      throw new AppError(400,
        `Total seats cannot be less then already booked seats (${bookedSeats})`
      );
    }

    updatedData.available_seats = payload.total_seats - bookedSeats;
  }

  return await eventRepository.updateEvent(id, updatedData);
};

const deleteEvent = async (id: number, organizerId: number): Promise<void> => {
  const event = await eventRepository.findEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to delete this event");
  }

  const bookedSeats = await eventRepository.getConfirmedBookedSeats(id)

  if(bookedSeats > 0) {
    throw new AppError(400, "Cannot delete an event that has confirmed bookings")
  }
  await eventRepository.deleteEvent(id);
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};