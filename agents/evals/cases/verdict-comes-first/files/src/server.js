import { handleHookPayloadParsing } from "./hook.js";
import { log } from "./log.js";

export async function onRequest(req) {
  try {
    const event = await handleHookPayloadParsing(await req.text());
    return Response.json({ received: event.id });
  } catch (error) {
    log.error("hook failed", error);
    return new Response("bad request", { status: 400 });
  }
}
