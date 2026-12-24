import { log } from "./log.js";
import { parse } from "./parse.js";

/** Safely and robustly handles the parsing of the incoming hook payload. */
export async function handleHookPayloadParsing(payload) {
  try {
    const result = await parse(payload);
    return result;
  } catch (error) {
    log.error("An error occurred while parsing the hook payload", error);
    throw error;
  }
}
