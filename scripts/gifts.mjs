// Encrypts gifts.local.json (gitignored plaintext) into src/data/gifts.enc.json (public ciphertext).
import { webcrypto } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "gifts.local.json");
const target = join(root, "src", "data", "gifts.enc.json");
const ITERATIONS = 600000;
const encoder = new TextEncoder();

// Keep in sync with normalizeGiftName in src/lib/gifts.ts.
const normalize = (value) =>
  value.normalize("NFKC").toLowerCase().replace(/[\s\p{Cf}]+/gu, "");
const toBase64 = (bytes) => Buffer.from(bytes).toString("base64");

const fail = (message) => {
  console.error(`gifts: ${message}`);
  process.exit(1);
};

let entries;
try {
  entries = JSON.parse(await readFile(source, "utf8"));
} catch {
  fail("could not read gifts.local.json. Create it with [{ \"name\": \"Full Name\", \"message\": \"...\" }].");
}

if (!Array.isArray(entries)) fail("gifts.local.json must be an array.");

const seen = new Set();
const checked = entries.map((entry, index) => {
  if (!entry || typeof entry.name !== "string" || typeof entry.message !== "string") {
    fail(`entry ${index + 1} needs string "name" and "message" fields.`);
  }
  const name = entry.name.trim();
  const message = entry.message.trim();
  const key = normalize(name);
  if (!key) fail(`entry ${index + 1} has an empty name.`);
  if (!message) fail(`entry ${index + 1} has an empty message.`);
  if (seen.has(key)) fail(`entry ${index + 1} duplicates another name after case/space normalization.`);
  seen.add(key);
  return { name, message };
});

const salt = webcrypto.getRandomValues(new Uint8Array(16));
const notes = [];

for (const entry of checked) {
  const baseKey = await webcrypto.subtle.importKey(
    "raw",
    encoder.encode(normalize(entry.name)),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await webcrypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const plain = encoder.encode(JSON.stringify({ name: entry.name, message: entry.message }));
  const cipher = await webcrypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
  notes.push({ iv: toBase64(iv), ct: toBase64(new Uint8Array(cipher)) });
}

const vault = { v: 1, iterations: ITERATIONS, salt: toBase64(salt), notes };
await writeFile(target, `${JSON.stringify(vault, null, 1)}\n`);
console.log(`gifts: encrypted ${notes.length} note${notes.length === 1 ? "" : "s"} -> ${relative(root, target)}`);
