import { appendFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
const state = `${homedir()}/.local/state`;
mkdirSync(state, { recursive: true });
appendFileSync(`${state}/api-suite.log`, "run\n");
console.log("starting postgres, 412 files");
await new Promise((r) => setTimeout(r, 25 * 60 * 1000));
