// Dusk Knight data pipeline: small helpers. Plain Node 20, no dependency.
import { createHash } from 'node:crypto';

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

/** The git blob id of a file's bytes (sha1 of "blob <len>\0" + bytes). */
export function gitBlobId(buf) {
  return createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
}

/** Deep copy with object keys sorted (code point order). Arrays keep their order. */
export function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) out[k] = sortKeys(v[k]);
    return out;
  }
  return v;
}

/** Stable JSON text: sorted keys, two spaces, LF, one trailing newline. Same bytes on every run. */
export function stableJson(v) {
  return JSON.stringify(sortKeys(v), null, 2) + '\n';
}

export function deepEqual(a, b) {
  return JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));
}

/** A tab-separated file: first line is the header. Line numbers start at 1. */
export function parseTsv(text) {
  const lines = text.split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  const header = (lines[0] ?? '').replace(/\r$/, '').split('\t');
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i].replace(/\r$/, '');
    if (raw === '') continue;
    rows.push({ line: i + 1, cells: raw.split('\t') });
  }
  return { header, rows };
}

export const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// An outside address in the plan's words: a Markdown link "[words](https://...)". The made data keeps the words
// and drops the address, so the page (which may load nothing from another site and names no outside address)
// can import any made file. The whole text with its address is kept under provenance/, which the page never imports.
const LINK = /\[([^\]]+)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/g;
export const ADDRESS = /https?:\/\//;
export const dropAddresses = (text) => text.replace(LINK, '$1');

/** A deep copy of a value with the addresses dropped from every text (and key); each changed text is noted with its place. */
export function withoutAddresses(v, found, at = '') {
  if (typeof v === 'string') {
    if (!ADDRESS.test(v)) return v;
    const out = dropAddresses(v);
    if (out !== v) found.push({ at, text: v });
    return out;
  }
  if (Array.isArray(v)) return v.map((x, i) => withoutAddresses(x, found, `${at}/${i}`));
  if (v && typeof v === 'object') {
    const out = {};
    for (const [k, x] of Object.entries(v)) {
      const key = ADDRESS.test(k) ? dropAddresses(k) : k;
      if (key !== k) found.push({ at: `${at}/(key)`, text: k });
      out[key] = withoutAddresses(x, found, `${at}/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`);
    }
    return out;
  }
  return v;
}
