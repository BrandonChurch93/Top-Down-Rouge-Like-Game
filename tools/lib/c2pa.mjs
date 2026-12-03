// The content credentials block of a picture, read and never written.
//
// The picture tool's PNG files carry one chunk `caBX`: a C2PA manifest store in JUMBF boxes, whose
// assertions and claim are CBOR (MEASURED by the lead on Dec 3, 2026, 1:13 AM MT, on nine files; ASSETS.md,
// "Whether the tool's files carry a mark"). This file walks the chunks, the boxes and the CBOR and gives what
// the block says of the making: the model (`softwareAgent`), the maker's service (`claim_generator_info`),
// the second (`when`) and the source type (`digitalSourceType`). It checks no signature: it reads what the
// block says, not whether the block is true.
//
// Pure: bytes in, words out (tests/tools/marks.test.ts builds its own files).

const PNG_SIGN = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** The chunk that holds the block in a PNG file. */
export const BLOCK_CHUNK = 'caBX';

/**
 * Every chunk of a PNG file in its order: its type and its bytes. Throws on a file that is not a PNG or
 * whose chunks run past its end.
 * @param {Uint8Array} bytes
 * @returns {{ type: string, data: Uint8Array }[]}
 */
export function pngChunks(bytes) {
  if (bytes.length < PNG_SIGN.length || PNG_SIGN.some((b, i) => bytes[i] !== b)) throw new Error('not a PNG file');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = [];
  let at = PNG_SIGN.length;
  while (at < bytes.length) {
    if (at + 12 > bytes.length) throw new Error(`a chunk begins at byte ${at} and the file ends before its end`);
    const length = view.getUint32(at);
    const type = String.fromCharCode(bytes[at + 4], bytes[at + 5], bytes[at + 6], bytes[at + 7]);
    const end = at + 8 + length;
    if (end + 4 > bytes.length) throw new Error(`the chunk ${type} at byte ${at} runs past the file's end`);
    out.push({ type, data: bytes.subarray(at + 8, end) });
    at = end + 4;
  }
  return out;
}

/**
 * One CBOR item at a place, and the place after it. Maps become objects (their keys as words), byte
 * strings stay bytes, a tag gives the item it tags.
 * @param {Uint8Array} bytes
 * @param {number} [start]
 * @returns {{ value: any, next: number }}
 */
export function cborItem(bytes, start = 0) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = new TextDecoder('utf-8');
  const need = (at, n) => { if (at + n > bytes.length) throw new Error(`the CBOR ends in the middle of an item at byte ${at}`); };
  const read = (at, depth) => {
    if (depth > 64) throw new Error('the CBOR nests deeper than 64 items');
    need(at, 1);
    const first = bytes[at];
    const major = first >> 5;
    const info = first & 31;
    let p = at + 1;
    let n = info;
    let open = false;
    if (info === 24) { need(p, 1); n = bytes[p]; p += 1; }
    else if (info === 25) { need(p, 2); n = view.getUint16(p); p += 2; }
    else if (info === 26) { need(p, 4); n = view.getUint32(p); p += 4; }
    else if (info === 27) { need(p, 8); n = Number(view.getBigUint64(p)); p += 8; }
    else if (info === 31) open = true;
    else if (info > 27) throw new Error(`a CBOR item at byte ${at} has a length this reader does not know`);
    const stop = (q) => { need(q, 1); return bytes[q] === 0xff; };
    if (major === 0) return { value: n, next: p };
    if (major === 1) return { value: -1 - n, next: p };
    if (major === 2 || major === 3) {
      if (open) {
        const parts = [];
        while (!stop(p)) { const r = read(p, depth + 1); parts.push(r.value); p = r.next; }
        return { value: major === 3 ? parts.join('') : Uint8Array.from(parts.flatMap((x) => [...x])), next: p + 1 };
      }
      need(p, n);
      const piece = bytes.subarray(p, p + n);
      return { value: major === 3 ? text.decode(piece) : piece, next: p + n };
    }
    if (major === 4) {
      const list = [];
      for (let i = 0; open ? !stop(p) : i < n; i += 1) { const r = read(p, depth + 1); list.push(r.value); p = r.next; }
      return { value: list, next: open ? p + 1 : p };
    }
    if (major === 5) {
      /** @type {Record<string, any>} */
      const map = {};
      for (let i = 0; open ? !stop(p) : i < n; i += 1) {
        const k = read(p, depth + 1);
        const v = read(k.next, depth + 1);
        map[String(k.value)] = v.value;
        p = v.next;
      }
      return { value: map, next: open ? p + 1 : p };
    }
    if (major === 6) return read(p, depth + 1);
    // major 7: the simple values and the floats.
    if (info === 20) return { value: false, next: p };
    if (info === 21) return { value: true, next: p };
    if (info === 22 || info === 23) return { value: null, next: p };
    if (info === 26) return { value: view.getFloat32(p - 4), next: p };
    if (info === 27) return { value: view.getFloat64(p - 8), next: p };
    return { value: null, next: p };
  };
  return read(start, 0);
}

/**
 * The boxes of a run of JUMBF bytes, in their order. A superbox (`jumb`) gives its label (from its
 * description box, `jumd`) and the boxes inside it; another box gives its bytes.
 * @param {Uint8Array} bytes
 * @returns {{ type: string, label: string | null, data: Uint8Array, boxes: any[] }[]}
 */
export function jumbfBoxes(bytes, depth = 0) {
  if (depth > 16) throw new Error('the boxes nest deeper than 16');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = [];
  let at = 0;
  while (at < bytes.length) {
    if (at + 8 > bytes.length) throw new Error(`a box begins at byte ${at} and the block ends before its head`);
    let length = view.getUint32(at);
    const type = String.fromCharCode(bytes[at + 4], bytes[at + 5], bytes[at + 6], bytes[at + 7]);
    let head = 8;
    if (length === 1) { if (at + 16 > bytes.length) throw new Error(`the box ${type} at byte ${at} has no whole length`); length = Number(view.getBigUint64(at + 8)); head = 16; }
    else if (length === 0) length = bytes.length - at;
    if (length < head || at + length > bytes.length) throw new Error(`the box ${type} at byte ${at} runs past the block's end`);
    const data = bytes.subarray(at + head, at + length);
    const box = { type, label: /** @type {string | null} */ (null), data, boxes: /** @type {any[]} */ ([]) };
    if (type === 'jumb') {
      box.boxes = jumbfBoxes(data, depth + 1);
      const d = box.boxes.find((b) => b.type === 'jumd');
      // The description box: 16 bytes of the content's type, one of toggles, then the label up to its 0
      // when the toggles' second bit says there is one.
      if (d && d.data.length > 17 && (d.data[16] & 2) !== 0) {
        let end = 17;
        while (end < d.data.length && d.data[end] !== 0) end += 1;
        box.label = new TextDecoder('utf-8').decode(d.data.subarray(17, end));
      }
    }
    out.push(box);
    at += length;
  }
  return out;
}

const isMap = (x) => x !== null && typeof x === 'object' && !Array.isArray(x) && !(x instanceof Uint8Array);
const word = (x) => (typeof x === 'string' && x !== '' ? x : null);

/** Every superbox of a tree of boxes whose label begins with these words, in the tree's order. */
function labelled(boxes, begins, found = []) {
  for (const b of boxes) {
    if (b.type !== 'jumb') continue;
    if (typeof b.label === 'string' && b.label.startsWith(begins)) found.push(b);
    labelled(b.boxes, begins, found);
  }
  return found;
}

const cborOf = (box) => { const c = box.boxes.find((b) => b.type === 'cbor'); return c ? cborItem(c.data).value : null; };

/**
 * What a block says of the making. Where the store holds more than one manifest the last one speaks (the
 * newest stands last). A word the block does not give is null.
 * @param {Uint8Array} block the bytes of the chunk
 * @returns {{ model: string | null, agent: string | null, service: string | null, when: string | null, sourceType: string | null, words: string[] }}
 */
export function readBlock(block) {
  const boxes = jumbfBoxes(block);
  const made = { model: /** @type {string | null} */ (null), agent: /** @type {string | null} */ (null), service: /** @type {string | null} */ (null), when: /** @type {string | null} */ (null), sourceType: /** @type {string | null} */ (null), words: /** @type {string[]} */ ([]) };
  for (const box of labelled(boxes, 'c2pa.actions')) {
    const a = cborOf(box);
    const actions = isMap(a) && Array.isArray(a.actions) ? a.actions.filter(isMap) : [];
    // The action that made the picture; where none is named so, the first that names what made it.
    const act = actions.find((x) => x.action === 'c2pa.created') ?? actions.find((x) => x.softwareAgent !== undefined);
    if (!act) continue;
    const agent = act.softwareAgent;
    made.agent = isMap(agent) ? word(agent.name) : word(agent);
    made.model = isMap(agent) ? word(agent.version) ?? word(agent.name) : word(agent);
    made.when = word(act.when);
    made.sourceType = word(act.digitalSourceType);
  }
  for (const box of labelled(boxes, 'c2pa.claim')) {
    const c = cborOf(box);
    if (!isMap(c)) continue;
    const info = Array.isArray(c.claim_generator_info) ? c.claim_generator_info.find(isMap) : c.claim_generator_info;
    made.service = (isMap(info) ? word(info.name) : null) ?? word(c.claim_generator);
  }
  made.words = [made.model, made.agent, made.service].filter((x) => x !== null);
  return made;
}

/**
 * A picture's block, read from the file's bytes. `block` is false when the file carries none; `fault` says
 * why a file or a block could not be read (then nothing is known of it, which is not the same as none).
 * @param {Uint8Array} bytes
 */
export function markOf(bytes) {
  let chunks;
  try { chunks = pngChunks(bytes); } catch (e) { return { block: null, bytes: 0, fault: String(e.message ?? e), made: null }; }
  const blocks = chunks.filter((c) => c.type === BLOCK_CHUNK);
  if (blocks.length === 0) return { block: false, bytes: 0, fault: null, made: null };
  const block = blocks[blocks.length - 1];
  try { return { block: true, bytes: block.data.length, fault: null, made: readBlock(block.data) }; }
  catch (e) { return { block: true, bytes: block.data.length, fault: String(e.message ?? e), made: null }; }
}
