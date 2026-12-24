import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_KEY);

export const mail = (row, options) =>
  resend.emails.send({ from: "Acme <hello@acme.test>", to: row.recipient, subject: row.subject, text: row.body }, options);
