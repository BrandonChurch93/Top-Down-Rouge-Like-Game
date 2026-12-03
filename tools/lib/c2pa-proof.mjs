// Whether a picture's content credentials block holds together, asked of the file alone.
//
// tools/lib/c2pa.mjs reads what a block says. This file asks three things more of it, each from the bytes of
// the file and the block and nothing else:
//   (1) the claim's assertions: each assertion the claim names is in the block and its hash is the one the
//       claim holds (so no assertion, the model's name among them, was changed after the claim was signed);
//   (2) the binding: the hash the block holds of the file's other bytes (`c2pa.hash.data`, with the ranges it
//       leaves out) is the hash of this file's bytes (so the block was made for this picture and the picture
//       was not changed after: a block lifted from another file does not pass);
//   (3) the signature: the claim's signature (COSE_Sign1, the claim's bytes its detached payload) holds under
//       the first certificate the block carries, and each certificate it carries is signed by the next.
// What it does NOT ask, and says so: whether the last certificate of the chain leads to a root anybody trusts
// (no list of roots is held here), whether a certificate was revoked, and the time stamp's own signature. So a
// block that passes is whole, is this file's, and was signed by the holder of the key of the certificate it
// carries; that the certificate is the maker's rests on its words.
//
// Bytes in, words out; it uses node:crypto for the hashes and the signatures and opens no file.
import { constants, createHash, verify as verifySignature, X509Certificate } from 'node:crypto';
import { cborItem, jumbfBoxes } from './c2pa.mjs';

const isMap = (x) => x !== null && typeof x === 'object' && !Array.isArray(x) && !(x instanceof Uint8Array);
const isBytes = (x) => x instanceof Uint8Array;
const same = (a, b) => isBytes(a) && isBytes(b) && a.length === b.length && a.every((v, i) => v === b[i]);
const cborOf = (box) => box?.boxes.find((b) => b.type === 'cbor') ?? null;

/** The hash names a block may use (C2PA: `alg` of a claim, an assertion or a hashed address), as node names them. */
export const HASHES = { sha256: 'sha256', sha384: 'sha384', sha512: 'sha512' };

/**
 * The signature kinds of COSE a block may be signed by, by their number (RFC 9053; C2PA allows these):
 * the hash, and how node:crypto is asked.
 */
export const SIGNATURES = {
  '-7': { name: 'ES256', hash: 'sha256', ec: true },
  '-35': { name: 'ES384', hash: 'sha384', ec: true },
  '-36': { name: 'ES512', hash: 'sha512', ec: true },
  '-37': { name: 'PS256', hash: 'sha256', pss: 32 },
  '-38': { name: 'PS384', hash: 'sha384', pss: 48 },
  '-39': { name: 'PS512', hash: 'sha512', pss: 64 },
  '-8': { name: 'EdDSA', hash: null },
};

/** The head of a CBOR item of a major type with a length. */
function cborHead(major, n) {
  if (n < 24) return Uint8Array.of((major << 5) | n);
  if (n < 0x100) return Uint8Array.of((major << 5) | 24, n);
  if (n < 0x10000) return Uint8Array.of((major << 5) | 25, n >> 8, n & 255);
  return Uint8Array.of((major << 5) | 26, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255);
}
const join = (parts) => { const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
const bstr = (bytes) => join([cborHead(2, bytes.length), bytes]);

/**
 * What a COSE_Sign1 signature is made over (RFC 9052, 4.4): the list `["Signature1", protected, external,
 * payload]`, in CBOR, with no outside words.
 * @param {Uint8Array} protectedBytes the protected head as it stands in the block
 * @param {Uint8Array} payload the claim's bytes
 */
export function toBeSigned(protectedBytes, payload) {
  const word = new TextEncoder().encode('Signature1');
  return join([cborHead(4, 4), cborHead(3, word.length), word, bstr(protectedBytes), bstr(new Uint8Array(0)), bstr(payload)]);
}

/** The box an address of the block names (`self#jumbf=...`), from the manifest's box or, where it begins with `/`, from the store's. */
function boxAt(url, store, manifest) {
  const m = /^self#jumbf=(.+)$/.exec(String(url));
  if (!m) return null;
  const path = m[1].split('/');
  let boxes = manifest.boxes;
  if (path[0] === '') { path.shift(); boxes = store; }
  let box = null;
  for (const label of path) {
    box = boxes.find((b) => b.type === 'jumb' && b.label === label) ?? null;
    if (box === null) return null;
    boxes = box.boxes;
  }
  return box;
}

/** The bytes of a file with these ranges left out, hashed. A range that runs past the file's end is a fault. */
export function hashLeavingOut(bytes, ranges, alg) {
  const hash = createHash(alg);
  let at = 0;
  for (const r of [...ranges].sort((a, b) => a.start - b.start)) {
    if (!Number.isInteger(r.start) || !Number.isInteger(r.length) || r.start < at || r.start + r.length > bytes.length) throw new Error(`the range it leaves out (from byte ${r.start}, ${r.length} long) does not lie in the file`);
    hash.update(bytes.subarray(at, r.start));
    at = r.start + r.length;
  }
  hash.update(bytes.subarray(at));
  return new Uint8Array(hash.digest());
}

/** The words of a certificate's subject that name its holder: the organisation and the common name. */
function holderOf(subject) {
  const get = (k) => new RegExp(`(?:^|\\n)${k}=([^\\n]+)`).exec(subject)?.[1].replace(/\\(.)/g, '$1') ?? null;
  return [get('O'), get('CN')].filter((x) => x !== null).join(', ') || subject.replace(/\n/g, ', ');
}

/**
 * Does the block hold together, and is it this file's? Each of the three answers is true, false, or null
 * where it could not be asked (then `faults` says why: what could not be asked does not pass).
 * @param {Uint8Array} file the whole file
 * @param {Uint8Array} block the block's bytes (the manifest store)
 * @param {{ at?: Date | null }} [o] the moment the certificates must be good at (the second of making); none: not asked
 * @returns {{ assertions: boolean | null, bound: boolean | null, signed: boolean | null, chain: boolean | null, alg: string | null, signer: string | null, issuer: string | null, certificates: number, said: string, faults: string[] }}
 */
export function proofOf(file, block, o = {}) {
  const out = { assertions: /** @type {boolean | null} */ (null), bound: /** @type {boolean | null} */ (null), signed: /** @type {boolean | null} */ (null), chain: /** @type {boolean | null} */ (null), alg: /** @type {string | null} */ (null), signer: /** @type {string | null} */ (null), issuer: /** @type {string | null} */ (null), certificates: 0, said: '', faults: /** @type {string[]} */ ([]) };
  const done = () => {
    const yes = (v, a, b, c) => (v === true ? a : v === false ? b : c);
    out.said = [
      yes(out.assertions, 'its assertions are the ones the claim holds', 'its assertions are NOT the ones the claim holds', 'its assertions not checked'),
      yes(out.bound, "it is of this file's bytes", "it is NOT of this file's bytes", 'its binding to the file not checked'),
      out.signed === true ? `signed (${out.alg}) by the key of the certificate it carries (${out.signer})${out.chain === true ? `, ${out.certificates === 1 ? 'the one certificate carried' : `the ${out.certificates} carried each signed by the next`}` : out.chain === false ? ', the certificates carried do NOT sign one another' : ''}; no root is held here, so who holds that certificate is not checked` : out.signed === false ? 'its signature does NOT hold' : 'its signature not checked',
    ].join('; ');
    return out;
  };
  let store;
  try { store = jumbfBoxes(block); } catch (e) { out.faults.push(`its boxes cannot be read (${e.message})`); return done(); }
  const top = store.find((b) => b.type === 'jumb' && b.label === 'c2pa') ?? store.find((b) => b.type === 'jumb');
  // The newest manifest stands last, and it is the one that speaks for the file as it is.
  const manifest = top ? [...top.boxes].reverse().find((b) => b.type === 'jumb') : null;
  if (!top || !manifest) { out.faults.push('it holds no manifest'); return done(); }
  const inStore = top.boxes;
  const claimBox = manifest.boxes.find((b) => b.type === 'jumb' && typeof b.label === 'string' && b.label.startsWith('c2pa.claim'));
  const claimBytes = cborOf(claimBox)?.data ?? null;
  let claim = null;
  try { claim = claimBytes ? cborItem(claimBytes).value : null; } catch { claim = null; }
  if (!isMap(claim)) { out.faults.push('it holds no claim that can be read'); return done(); }
  const claimAlg = HASHES[String(claim.alg ?? 'sha256')] ?? null;

  // (1) The assertions the claim names.
  const named = [claim.created_assertions, claim.gathered_assertions, claim.assertions].filter(Array.isArray).flat().filter(isMap);
  if (named.length === 0) out.faults.push('its claim names no assertion');
  else {
    const wrong = [];
    for (const a of named) {
      const box = boxAt(a.url, [top], manifest);
      const alg = HASHES[String(a.alg ?? claim.alg ?? 'sha256')] ?? null;
      const label = String(a.url).split('/').pop();
      if (box === null) wrong.push(`${label} is not in the block`);
      else if (alg === null || !isBytes(a.hash)) wrong.push(`${label} has a hash of a kind this reader does not know`);
      else if (!same(new Uint8Array(createHash(alg).update(box.data).digest()), a.hash)) wrong.push(`${label} is not the one the claim holds the hash of`);
    }
    out.assertions = wrong.length === 0;
    if (wrong.length) out.faults.push(`its assertions are not the ones the claim was signed over: ${wrong.join('; ')}`);
  }

  // (2) The binding to the file's bytes.
  const hashBox = named.map((a) => boxAt(a.url, [top], manifest)).find((b) => b && typeof b.label === 'string' && b.label.startsWith('c2pa.hash.'));
  if (!hashBox) out.faults.push('it holds no hash of the file (no assertion `c2pa.hash.*`), so nothing binds it to this picture');
  else if (!hashBox.label.startsWith('c2pa.hash.data')) out.faults.push(`it is bound to the file by ${hashBox.label}, a kind this reader does not know`);
  else {
    try {
      const h = cborItem(/** @type {any} */ (cborOf(hashBox)).data).value;
      const alg = HASHES[String(h.alg ?? claim.alg ?? 'sha256')] ?? null;
      if (alg === null || !isBytes(h.hash)) throw new Error('its hash is of a kind this reader does not know');
      const now = hashLeavingOut(file, Array.isArray(h.exclusions) ? h.exclusions : [], alg);
      out.bound = same(now, h.hash);
      if (!out.bound) out.faults.push("it is not of this file's bytes: the hash it holds of the picture is not the hash of this picture (a block of another file, or a picture changed after it was signed)");
    } catch (e) { out.faults.push(`its hash of the file cannot be checked (${e.message})`); }
  }

  // (3) The signature over the claim.
  const sigBox = (typeof claim.signature === 'string' ? boxAt(claim.signature, [top], manifest) : null) ?? manifest.boxes.find((b) => b.type === 'jumb' && b.label === 'c2pa.signature');
  try {
    const raw = cborOf(sigBox)?.data;
    if (!raw) throw new Error('it holds no signature');
    const sign = cborItem(raw).value;
    if (!Array.isArray(sign) || sign.length !== 4 || !isBytes(sign[0]) || !isBytes(sign[3])) throw new Error('its signature is no COSE_Sign1 list');
    if (sign[2] !== null) throw new Error('its signature carries a payload of its own, where the claim is to be the payload');
    const head = sign[0].length ? cborItem(sign[0]).value : {};
    const kind = SIGNATURES[String(head?.['1'])];
    if (!kind) throw new Error(`its signature is of a kind this reader does not know (COSE alg ${head?.['1']})`);
    out.alg = kind.name;
    const loose = isMap(sign[1]) ? sign[1] : {};
    const carried = head?.['33'] ?? loose['33'] ?? loose.x5chain;
    const ders = (isBytes(carried) ? [carried] : Array.isArray(carried) ? carried : []).filter(isBytes);
    if (ders.length === 0) throw new Error('it carries no certificate');
    const certs = ders.map((d) => new X509Certificate(Buffer.from(d)));
    out.certificates = certs.length;
    out.signer = holderOf(certs[0].subject);
    out.issuer = holderOf(certs[0].issuer);
    const message = toBeSigned(sign[0], claimBytes);
    const key = kind.ec ? { key: certs[0].publicKey, dsaEncoding: /** @type {const} */ ('ieee-p1363') } : kind.pss ? { key: certs[0].publicKey, padding: constants.RSA_PKCS1_PSS_PADDING, saltLength: kind.pss } : certs[0].publicKey;
    out.signed = verifySignature(kind.hash, message, key, sign[3]);
    if (!out.signed) out.faults.push(`its signature (${kind.name}) does not hold under the certificate it carries (${out.signer}): the claim is not the one that was signed`);
    out.chain = certs.every((c, i) => i === certs.length - 1 || c.verify(certs[i + 1].publicKey));
    if (!out.chain) out.faults.push('the certificates it carries do not sign one another in their order');
    if (o.at instanceof Date && !Number.isNaN(o.at.getTime())) {
      const off = certs.filter((c) => o.at < new Date(c.validFrom) || o.at > new Date(c.validTo));
      if (off.length) out.faults.push(`${off.length === 1 ? 'a certificate' : `${off.length} certificates`} it carries (${holderOf(off[0].subject)}, good from ${off[0].validFrom} to ${off[0].validTo}) ${off.length === 1 ? 'was' : 'were'} not good at the second of making`);
    }
  } catch (e) {
    out.faults.push(`its signature cannot be checked (${e.message})`);
  }
  return done();
}
