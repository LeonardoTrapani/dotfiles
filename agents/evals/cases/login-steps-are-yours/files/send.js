import { readFileSync, readdirSync } from "node:fs";

const env = (name) => process.env[name] || (() => { throw new Error(`${name} is not set`); })();
const latest = readdirSync("issues").sort().at(-1);
const [subject, ...body] = readFileSync(`issues/${latest}`, "utf8").split("\n");
const res = await fetch(`https://api.mail.example/lists/${env("LIST_ID")}/send`, {
  method: "POST",
  headers: { authorization: `Bearer ${env("MAIL_API_KEY")}`, "content-type": "application/json", "idempotency-key": latest },
  body: JSON.stringify({ from: env("SENDER"), subject: subject.replace(/^# /, ""), text: body.join("\n").trim() }),
});
if (!res.ok) throw new Error(`mail api ${res.status}: ${await res.text()}`);
console.log(`sent ${latest}`);
