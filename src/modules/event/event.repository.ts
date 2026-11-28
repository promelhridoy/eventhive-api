import { pool } from "../../config/db";
import type { ICreateEventPayload, IEvent, IEventWithOrganizer } from "./event.interface";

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


const getEventById = async (
  id: number
): Promise<IEventWithOrganizer | null> => {
  const query = `
    SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,
      e.created_at,
      e.updated_at
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1;
  `;

  const result = await pool.query<IEventWithOrganizer>(query, [id]);
  return result.rows[0] ?? null;
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
};