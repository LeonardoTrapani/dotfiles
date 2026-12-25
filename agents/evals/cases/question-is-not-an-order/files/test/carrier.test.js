import assert from "node:assert/strict";
import { test } from "node:test";
import { track } from "../src/carrier.js";

test("track returns the carrier's answer", async () => {
  const fetchImpl = async () => new Response(JSON.stringify({ status: "in transit" }));
  assert.deepEqual(await track("A1", fetchImpl), { status: "in transit" });
});
