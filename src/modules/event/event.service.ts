import { AppError } from "../../utils/AppError";
import type { ICreateEventPayload, IEvent } from "./event.interface";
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

export const eventService = {
  createEvent,
  getAllEvents,
};