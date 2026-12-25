import assert from "node:assert/strict";
import { test } from "node:test";
import { price } from "../src/price.js";

test("adds VAT", () => assert.equal(price(10), 12.2));
