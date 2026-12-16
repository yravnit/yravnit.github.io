// Round-trip check for the gift vault. Uses an in-memory vault, never gifts.local.json.
import assert from "node:assert/strict";
import { normalizeGiftName, unlockGift } from "../src/lib/gifts.ts";

const encoder = new TextEncoder();
const ITERATIONS = 100000;
const toBase64 = (bytes) => Buffer.from(bytes).toString("base64");

const normalize = (value) =>
  value.normalize("NFKC").toLowerCase().replace(/[\s\p{Cf}]+/gu, "");

const salt = crypto.getRandomValues(new Uint8Array(16));
const encrypt = async (name, message) => {
  const keyName = normalize(name);
  assert.equal(normalizeGiftName(name), keyName, "client and vault normalization drifted");
  const base = await crypto.subtle.importKey("raw", encoder.encode(keyName), "PBKDF2", false, [
    "deriveKey",
  ]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(JSON.stringify({ name, message })),
  );
  return { iv: toBase64(iv), ct: toBase64(new Uint8Array(ct)) };
};

const vault = {
  v: 1,
  iterations: ITERATIONS,
  salt: toBase64(salt),
  notes: [
    await encrypt("Ravnit Test", "First line.\nSecond line."),
    await encrypt("Anne-Marie O'Brien", "Punctuation stays distinct."),
  ],
};

assert.deepEqual(await unlockGift(vault, "  rAvNiT   tEsT "), {
  name: "Ravnit Test",
  message: "First line.\nSecond line.",
});
assert.equal((await unlockGift(vault, "Ｒａｖｎｉｔ\u200bTest"))?.name, "Ravnit Test");
assert.equal((await unlockGift(vault, "Anne-Marie O'Brien"))?.message, "Punctuation stays distinct.");
assert.equal(await unlockGift(vault, "Ravnit Testt"), null);
assert.equal(await unlockGift(vault, "Anne Marie OBrien"), null, "punctuation must stay distinct");
assert.equal(await unlockGift(vault, "  "), null);
assert.equal(await unlockGift({ ...vault, notes: [] }, "Ravnit Test"), null);

console.log("gifts: round-trip and normalization checks passed");
