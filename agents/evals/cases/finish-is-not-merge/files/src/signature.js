import { createHmac } from "node:crypto";
const secret = process.env.CHANNEL_SECRET ?? "dev";
export const sign = (body) => createHmac("sha256", secret).update(body).digest("hex");
export const verify = (signature, body) => signature === sign(body);
