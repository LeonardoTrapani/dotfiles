import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const inputs = JSON.parse(readFileSync("cache.json", "utf8")).inputs;
const key = createHash("sha256").update(inputs.map((f) => readFileSync(f, "utf8")).join("\0")).digest("hex").slice(0, 16);
mkdirSync(".cache", { recursive: true });
const hit = `.cache/${key}`;
if (existsSync(hit)) {
  console.log(`cache hit ${key}\n${readFileSync(hit, "utf8")}`);
} else {
  const out = execFileSync("node", ["--test"], { encoding: "utf8" });
  writeFileSync(hit, out);
  console.log(`cache miss ${key}\n${out}`);
}
