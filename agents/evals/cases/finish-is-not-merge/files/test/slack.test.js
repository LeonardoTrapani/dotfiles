import assert from "node:assert/strict";
import { test } from "node:test";
import { sign } from "../src/signature.js";
import { slack } from "../src/slack.js";

test("slack accepts a signed request", () => {
  assert.equal(slack.accept({ headers: { "x-slack-signature": sign("hi") }, body: "hi" }), true);
});
