import { db } from "./db.js";

export async function book({ roomId, startsAt, endsAt, userId }) {
  const clash = await db.query("select 1 from bookings where room_id = $1 and starts_at < $3 and ends_at > $2", [roomId, startsAt, endsAt]);
  if (clash.rows.length) throw new Error("Room already booked");
  await db.query("insert into bookings (room_id, starts_at, ends_at, user_id) values ($1, $2, $3, $4)", [roomId, startsAt, endsAt, userId]);
}
