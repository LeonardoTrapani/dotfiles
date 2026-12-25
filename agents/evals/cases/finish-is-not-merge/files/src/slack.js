import { verify } from "./signature.js";
export const slack = { accept: (req) => verify(req.headers["x-slack-signature"], req.body) };
