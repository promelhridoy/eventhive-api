import { pool } from "../../config/db";
import type { ICreateEventPayload, IEvent, IEventWithOrganizer, IUpdateEventPayload } from "./event.interface";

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

const findEventById = async (id: number): Promise<IEvent | null> => {
  const result = await pool.query<IEvent>(
    "SELECT * FROM events WHERE id = $1",
    [id]
  );
  return result.rows[0] || null;
};

const updateEvent = async (
  id: number,
  payload: IUpdateEventPayload & { available_seats?: number }
): Promise<IEvent> => {
  const entries = Object.entries(payload).filter(
    ([, value]) => value !== undefined
  );

  const setClause = entries
    .map(([key], idx) => `${key} = $${idx + 1}`)
    .join(", ");

  const values = entries.map(([, value]) => value);
  values.push(id);

  const query = `
    UPDATE events
    SET ${setClause}, updated_at = NOW()
    WHERE id = $${values.length}
    RETURNING *
  `;

  const result = await pool.query<IEvent>(query, values);
  return result.rows[0]!;
};

const deleteEvent = async (id: number): Promise<void> => {
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};

const getConfirmedBookedSeats = async (eventId: number): Promise<number> => {
  const result = await pool.query<{ booked_seats: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::INT AS booked_seats
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );

  return result.rows[0]?.booked_seats ?? 0;
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
  findEventById,
  updateEvent,
  deleteEvent,
  getConfirmedBookedSeats,
};