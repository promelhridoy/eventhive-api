import { pool } from "../../config/db";
import type { ICreateEventPayload, IEvent } from "./event.interface";

const createEvent = async (
  organizerId: number,
  payload: ICreateEventPayload
): Promise<IEvent> => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const query = `
    INSERT INTO events (
      organizer_id,
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8)
    RETURNING *;
  `;

  const values = [
    organizerId,
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  ];

  const result = await pool.query<IEvent>(query, values);
  return result.rows[0]!;
};

export const eventRepository = {
  createEvent,
};