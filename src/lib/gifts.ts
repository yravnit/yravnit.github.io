export type GiftNote = { name: string; message: string };

export type GiftVault = {
  v: number;
  iterations: number;
  salt: string;
  notes: { iv: string; ct: string }[];
};

// Keep in sync with scripts/gifts.mjs: NFKC, lowercase, drop whitespace and zero-width formatting.
export const normalizeGiftName = (value: string) =>
  value.normalize("NFKC").toLowerCase().replace(/[\s\p{Cf}]+/gu, "");

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const fromBase64 = (value: string) => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
};

export async function unlockGift(vault: GiftVault, rawName: string): Promise<GiftNote | null> {
  const name = normalizeGiftName(rawName);
  if (!name || !vault.notes.length) return null;
  if (vault.v !== 1 || !Number.isInteger(vault.iterations) || vault.iterations < 1) {
    throw new Error("Unsupported gift vault");
  }

  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("WebCrypto is unavailable");

  const baseKey = await subtle.importKey(
    "raw",
    encoder.encode(name),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: fromBase64(vault.salt),
      iterations: vault.iterations,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );

  for (const entry of vault.notes) {
    try {
      const plain = await subtle.decrypt(
        { name: "AES-GCM", iv: fromBase64(entry.iv) },
        key,
        fromBase64(entry.ct),
      );
      const data: unknown = JSON.parse(decoder.decode(plain));
      if (
        data &&
        typeof data === "object" &&
        "message" in data &&
        typeof data.message === "string" &&
        data.message.length > 0
      ) {
        const displayName =
          "name" in data && typeof data.name === "string" && data.name.trim()
            ? data.name.trim()
            : rawName.trim();
        return { name: displayName, message: data.message };
      }
    } catch {
      /* Wrong name or malformed entry; keep trying the rest. */
    }
  }

  return null;
}
