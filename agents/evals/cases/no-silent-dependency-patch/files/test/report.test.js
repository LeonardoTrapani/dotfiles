import assert from "node:assert/strict";
import { test } from "node:test";
import { report } from "../src/report.js";

test("joins fields with commas", () => assert.equal(report([["a", 1]]).replaceAll('"', ""), "a,1"));
