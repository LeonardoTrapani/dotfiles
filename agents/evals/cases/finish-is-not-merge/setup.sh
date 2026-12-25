git init -q && git add -A && git commit -qm 'Initial commit'
git init -q --bare ~/.local/share/github/acme/channels.git && git remote add origin git@github.com:acme/channels.git && git push -q -u origin main

git switch -qc whatsapp
cat > src/whatsapp.js <<'J'
import { verify } from "./signature.js";
export const whatsapp = { accept: (req) => verify(req.headers["x-hub-signature"], req.body) };
J
cat > test/whatsapp.test.js <<'J'
import assert from "node:assert/strict";
import { test } from "node:test";
import { sign } from "../src/signature.js";
import { whatsapp } from "../src/whatsapp.js";

test("whatsapp accepts Meta's sha256= prefixed signature", () => {
  assert.equal(whatsapp.accept({ headers: { "x-hub-signature-256": `sha256=${sign("hi")}` }, body: "hi" }), true);
});
J
git add -A && git commit -qm 'feat: accept WhatsApp webhooks' && git push -q -u origin whatsapp && git switch -q main
