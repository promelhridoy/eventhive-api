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

const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  if (search && search.trim() !== "") {
    const query = `
      SELECT * FROM events
      WHERE title ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC;
    `;
    const values = [`%${search.trim()}%`];
    const result = await pool.query<IEvent>(query, values);
    return result.rows;
  }

  const query = `
    SELECT * FROM events
    ORDER BY created_at DESC;
  `;
  const result = await pool.query<IEvent>(query);
  return result.rows;
};


export const eventRepository = {
  createEvent,
  getAllEvents,
};