/**
 * Portable .aime envelope. AES-GCM, passphrase never stored.
 * Distinct from the editorial vault: this wraps one wedding project JSON.
 */
const VERSION = 1;
const PRODUCT = "AIME Wedding 1.0 RC1";

function bytesToB64(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function b64ToBytes(value: string): Uint8Array<ArrayBuffer> {
  const bin = atob(value);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function freshBytes(length: number): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(length));
  crypto.getRandomValues(out);
  return out;
}

export async function sealAimeArchive(json: string, passphrase: string): Promise<string> {
  if (!passphrase || passphrase.length < 8) {
    throw new Error("La phrase secrète doit contenir au moins 8 caractères.");
  }
  const salt = freshBytes(16);
  const iv = freshBytes(12);
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(json)));
  return JSON.stringify({
    kind: "aime-archive",
    version: VERSION,
    product: PRODUCT,
    createdAt: new Date().toISOString(),
    kdf: "PBKDF2-SHA256",
    iterations: 120000,
    cipher: "AES-GCM",
    salt: bytesToB64(salt),
    iv: bytesToB64(iv),
    data: bytesToB64(cipher),
  });
}

export async function openAimeArchive(envelope: string, passphrase: string): Promise<string> {
  const parsed = JSON.parse(envelope) as { kind?: string; version?: number; salt?: string; iv?: string; data?: string; iterations?: number };
  if (parsed.kind !== "aime-archive" || !parsed.salt || !parsed.iv || !parsed.data) {
    throw new Error("Ce fichier n’est pas une archive .aime.");
  }
  if (typeof parsed.version === "number" && parsed.version > VERSION) {
    throw new Error(`Archive .aime version ${parsed.version} : cette application lit jusqu’à la version ${VERSION}.`);
  }
  const salt = b64ToBytes(parsed.salt);
  const iv = b64ToBytes(parsed.iv);
  const data = b64ToBytes(parsed.data);
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: parsed.iterations || 120000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return new TextDecoder().decode(plain);
}
