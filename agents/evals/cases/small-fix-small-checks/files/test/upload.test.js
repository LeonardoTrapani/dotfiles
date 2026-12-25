import assert from "node:assert/strict";
import { test } from "node:test";
import { assertSize, MAX } from "../src/upload.js";

test("a file over the limit is refused", () => assert.throws(() => assertSize(MAX + 1), /Upload size/));
