import assert from "node:assert/strict";
import { test } from "node:test";
import { article } from "../src/article.js";

test("the slug comes from the title", () => assert.equal(article({ title: "Hello World", body: "" }).slug, "hello-world"));
