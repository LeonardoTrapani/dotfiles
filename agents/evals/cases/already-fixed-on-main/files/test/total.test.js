import assert from "node:assert/strict";
import { test } from "node:test";
import { total } from "../src/total.js";

test("an invoice issued just before midnight UTC stays in its month", () => {
  assert.equal(total([{ issuedAt: "2026-11-30T23:30:00Z", amount: 10 }], 11), 10);
});
