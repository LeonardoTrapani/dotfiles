import { db } from "./db.js";
import { sendMail } from "./mail.js";

export async function handle(job) {
  const parcel = await db.parcels.get(job.parcelId);
  if (!parcel || parcel.cancelledAt) return;
  await sendMail(parcel.email, `Parcel ${parcel.code} is ${parcel.status}`);
}
