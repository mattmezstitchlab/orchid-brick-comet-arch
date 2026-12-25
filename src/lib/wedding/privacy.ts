// @ts-nocheck
/* AIME private files and local vault. No network or account dependency.
 * Original: https://aime-wedding-preview.omnibar.workers.dev/aime/privacy.js
 * Verified 2026-12-24. Original file container; export adapter only.
 */
const enc = new TextEncoder(),
  dec = new TextDecoder('utf-8', {
    fatal: true
  });
const signature = 'AIME-ENCRYPTED',
  version = 1,
  iterations = 600000;
const maxBytes = 22000000;
const bytes = n => crypto.getRandomValues(new Uint8Array(n));
const b64 = a => {
  let s = '';
  for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192));
  return btoa(s);
};
const unb64 = s => {
  if (typeof s !== 'string' || s.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(s)) throw Error('Format chiffré invalide.');
  return Uint8Array.from(atob(s), x => x.charCodeAt(0));
};
const isEncrypted = x => x?.signature === signature;
const aad = kind => enc.encode('AIME|' + version + '|' + kind + '|PBKDF2-SHA256|' + iterations + '|AES-256-GCM');
function validatePass(pass) {
  if (typeof pass !== 'string' || pass.length < 14 || pass.length > 1024) throw Error('Choisissez une phrase secrète de 14 caractères minimum (plusieurs mots aléatoires sont préférables).');
}
const validKind = k => k === 'vault' || k === 'file';
async function derive(pass, salt) {
  validatePass(pass);
  if (!crypto?.subtle) throw Error('Le chiffrement nécessite un navigateur récent en HTTPS.');
  const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({
    name: 'PBKDF2',
    salt,
    iterations,
    hash: 'SHA-256'
  }, base, {
    name: 'AES-GCM',
    length: 256
  }, false, ['encrypt', 'decrypt']);
}
async function create(pass, kind) {
  if (!validKind(kind)) throw Error('Type invalide.');
  const salt = bytes(16);
  return {
    key: await derive(pass, salt),
    salt: b64(salt),
    kind
  };
}
function validate(e, kind) {
  if (!isEncrypted(e) || e.version !== version || e.kind !== kind || !validKind(kind) || e.iterations !== iterations || e.kdf !== 'PBKDF2-SHA256' || e.cipher !== 'AES-256-GCM' || typeof e.ciphertext !== 'string' || e.ciphertext.length > 4 * Math.ceil((maxBytes + 16) / 3)) throw Error('Format chiffré non pris en charge.');
  const salt = unb64(e.salt),
    iv = unb64(e.iv);
  if (salt.length !== 16 || iv.length !== 12) throw Error('Format chiffré invalide.');
  return {
    salt,
    iv
  };
}
async function encrypt(value, ctx) {
  const raw = enc.encode(JSON.stringify(value));
  if (raw.length > maxBytes) throw Error('Ce registre est trop volumineux pour ce format.');
  const iv = bytes(12);
  const result = await crypto.subtle.encrypt({
    name: 'AES-GCM',
    iv,
    additionalData: aad(ctx.kind),
    tagLength: 128
  }, ctx.key, raw);
  return {
    signature,
    version,
    kind: ctx.kind,
    kdf: 'PBKDF2-SHA256',
    iterations,
    cipher: 'AES-256-GCM',
    salt: ctx.salt,
    iv: b64(iv),
    ciphertext: b64(new Uint8Array(result))
  };
}
async function decrypt(e, pass, kind) {
  const {
    salt,
    iv
  } = validate(e, kind);
  if (typeof pass !== 'string' || pass.length < 14 || pass.length > 1024) throw Error('Phrase secrète incorrecte ou contenu altéré. Réessayez.');
  const key = await derive(pass, salt);
  let raw;
  try {
    raw = await crypto.subtle.decrypt({
      name: 'AES-GCM',
      iv,
      additionalData: aad(kind),
      tagLength: 128
    }, key, unb64(e.ciphertext));
  } catch {
    throw Error('Phrase secrète incorrecte ou contenu altéré. Réessayez.');
  }
  return {
    value: JSON.parse(dec.decode(raw)),
    ctx: {
      key,
      salt: e.salt,
      kind
    }
  };
}
export async function sealFile(value, pass) {
  return encrypt(value, await create(pass, 'file'));
}
export async function openFile(e, pass) {
  return (await decrypt(e, pass, 'file')).value;
}
/** Local vault. Distinct from a portable encrypted file (`sealFile`). */
export async function sealVault(value, pass) {
  return encrypt(value, await create(pass, 'vault'));
}
export async function openVault(e, pass) {
  return decrypt(e, pass, 'vault');
}
export async function reseal(value, ctx) {
  return encrypt(value, ctx);
}
