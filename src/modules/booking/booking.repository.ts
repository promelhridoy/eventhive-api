import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { IBooking, IBookingWithEvent, ICreateBookingPayload } from "./booking.interface";

const createBooking = async (
  attendeeId: number,
  payload: ICreateBookingPayload
): Promise<IBooking> => {
  const client = await pool.connect();

  try {
    // Start database transaction
    await client.query("BEGIN");

    // Fetch and lock the event row to prevent concurrent overbooking
    const eventResult = await client.query<{
      id: number;
      organizer_id: number;
      available_seats: number;
      price: string;
      date: Date;
    }>(
      `SELECT id, organizer_id, available_seats, price, date
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [payload.event_id]
    );

    const event = eventResult.rows[0];

    // 1. Check if the event exists
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // 2. Prevent organizers from booking their own events
    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "Organizers cannot book their own events");
    }

    // 3. Check if the event date has already passed
    if (new Date(event.date) <= new Date()) {
      throw new AppError(400, "Cannot book tickets for an event that has already passed");
    }

    // 4. Verify sufficient seats are available
    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(
        400,
        `Insufficient seats available. Remaining seats: ${event.available_seats}`
      );
    }

    // 5. Calculate total price based on current event price
    const totalPrice = (Number(event.price) * payload.tickets_booked).toFixed(2);

    // 6. Decrement available seats and refresh updated_at timestamp
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id]
    );

    // 7. Create the confirmed booking record
    const bookingResult = await client.query<IBooking>(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [payload.event_id, attendeeId, payload.tickets_booked, totalPrice]
    );

    // Commit transaction if all operations succeed
    await client.query("COMMIT");
    return bookingResult.rows[0]!;
  } catch (error) {
    // Rollback all changes if any error occurs
    await client.query("ROLLBACK");
    throw error;
  } finally {
    // Release the database client back to the pool
    client.release();
  }
};

const getMyBookings = async (attendeeId: number): Promise<IBookingWithEvent[]> => {
  const query = `
    SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', to_char(e.date AT TIMESTAMP, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
  `;

  const result = await pool.query<IBookingWithEvent>(query, [attendeeId]);
  return result.rows;
};


const cancelBooking = async (
  bookingId: number,
  attendeeId: number
): Promise<IBooking> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Lock the booking row to prevent concurrent modifications
    const bookingResult = await client.query<IBooking>(
      `SELECT * FROM bookings WHERE id = $1 FOR UPDATE`,
      [bookingId]
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== attendeeId) {
      throw new AppError(403, "You are not authorized to cancel this booking");
    }

    // 2. Return 409 Conflict if already cancelled
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // 3. Fetch and lock the event row to check its date before restoring seats
    const eventResult = await client.query<{ id: number; date: Date }>(
      `SELECT id, date FROM events WHERE id = $1 FOR UPDATE`,
      [booking.event_id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError(404, "Associated event not found");
    }

    if (new Date(event.date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has already started"
      );
    }

    // 4. Update booking status to cancelled and refresh updated_at
    const updatedBookingResult = await client.query<IBooking>(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    // 5. Restore seats back to the event and refresh updated_at
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");
    return updatedBookingResult.rows[0]!;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingRepository = {
  createBooking,
  getMyBookings,
  cancelBooking,
};