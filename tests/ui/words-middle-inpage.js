// IN THE PAGE (given to the browser before the page's own code by tests/ui/words-middle-page-check.mjs): the measure of
// the words of one look. `__measure(screen, moment, live, other)` draws the look with its words and again without them
// (the canvas's own fillText and strokeText are held back for the second picture; between the two the screen `other` is
// shown, so that each is laid anew) and gives the page's composed items (read through the door of capture mode,
// `globalThis.__composed`, src/app/game.ts) and, for every word: its INK, the box of the pixels that differ between the
// two pictures; the rows of its capitals' top and of the line it stands on (as the kit's measure takes them,
// tests/world/kit/lay_measure.mjs `inkOf`: the first row with CAP_SHARE of the fullest row's ink, the last with
// BASE_SHARE of it); and its FACE: how far the ground runs from the ink, up, down, left and right, on the picture with
// no word, before the paint steps (a rim, a stud, a seal, an icon, another plate) or the picture ends.
// `__cropLast(x, y, width, height)`: a piece of the last look's picture with its words, as a PNG's data URL.
// The numbers here are the measure's own (levels of a colour, shares of a row, pixels of a walk): none of the game's.
(() => {
  const ft = CanvasRenderingContext2D.prototype.fillText, st = CanvasRenderingContext2D.prototype.strokeText;
  CanvasRenderingContext2D.prototype.fillText = function (...a) { if (globalThis.__noWords) return; return ft.apply(this, a); };
  CanvasRenderingContext2D.prototype.strokeText = function (...a) { if (globalThis.__noWords) return; return st.apply(this, a); };
  if (typeof OffscreenCanvasRenderingContext2D !== 'undefined') {
    const oft = OffscreenCanvasRenderingContext2D.prototype.fillText, ost = OffscreenCanvasRenderingContext2D.prototype.strokeText;
    OffscreenCanvasRenderingContext2D.prototype.fillText = function (...a) { if (globalThis.__noWords) return; return oft.apply(this, a); };
    OffscreenCanvasRenderingContext2D.prototype.strokeText = function (...a) { if (globalThis.__noWords) return; return ost.apply(this, a); };
  }
  let pad = null;
  const grab = () => {
    const stage = document.getElementById('stage');
    if (pad === null || pad.width !== stage.width || pad.height !== stage.height) { pad = document.createElement('canvas'); pad.width = stage.width; pad.height = stage.height; }
    const c = pad.getContext('2d', { willReadFrequently: true });
    c.clearRect(0, 0, pad.width, pad.height); c.drawImage(stage, 0, 0);
    return c.getImageData(0, 0, pad.width, pad.height);
  };
  const open = async (id, mo, live, noWords) => { globalThis.__noWords = noWords; if (live) window.game.openLive(id, mo); else window.game.openScreen(id, mo); await window.game.draw(); };
  const ICON_SLACK = 6, ICON_LEAST = 2;
  const STUD_SHARE = 0.03;
  // The icons the kit seats (the word `seat` of the one row of its register that carries it).
  let seatIcons = [];
  // The kit's register (the page's own file): how wide a picture of the kit is to its height.
  let kit = null;
  const LINES_FROM = 1.5, THR = 24, THR_LEAST = 4, STEP_LEAST = 6, SHARE = 0.3, CAP_SHARE = 0.08, BASE_SHARE = 0.35, STEP = 40, WINDOW = 12, SMOOTH = 2, FAR = 600, SAMPLES = 24;
  /** The words the page has composed now, each by what the check knows a word by: its text, size and weight. */
  const wordsNow = () => globalThis.__composed.items.filter((it) => it.kind === 'text').map((it) => ({ kind: 'text', text: it.text, sizePx: it.sizePx, weight: it.weight }));
  /** `__wordsOf(screen, moment)`: the words of a screen's moment with its fixed state, as `wordsNow` tells them. */
  globalThis.__wordsOf = async (id, mo) => { await open(id, mo, false, false); return wordsNow(); };
  /** The page's composed items as the measure keeps them: a word whole, another thing by its kind, its box and what the judge reads of it. */
  const itemsNow = () => JSON.parse(JSON.stringify(globalThis.__composed.items.map((it) => (it.kind === 'text' ? it : { kind: it.kind, rect: it.rect, piece: it.piece, art: it.art === undefined ? undefined : true, fill: it.fill, alpha: it.alpha, clip: it.clip, turn: it.turn, well: it.well === undefined ? undefined : { piece: it.well.piece, rect: it.well.rect } }))));
  /**
   * WHAT OF A WORD'S LINES STANDS OUTSIDE ITS ROOM, over it and under it (row O2967): the boxes, none where its lines stand inside. Known of a word whose
   * lines the composer TOLD (`told`: the painter draws those lines and breaks none itself, src/ui/paint.ts `layingOf`): they stand one line's height apart
   * (`lineHeight` of its size, never less than its size), a word of many lines (`lines` over one) drawn no taller than its room or its size a line (the
   * painter's `fit`), and set in its room by its `valign` (`wordPlace`). The letters of a line stand inside its em (the middle of the line's height, as
   * high as the word's size), so the first line's over-reach begins at its em's top and the last line's ends at its em's foot. NOT KNOWN, and left as it
   * was: a word the page breaks itself (no `told`), and a word past its room ACROSS (the painter draws none: it shrinks a word to its room's width).
   * PICKS J26, J27, J29 (row O2967 names the fault, a neighbour's ink read as a word's own, and no measure of a reach):
   *  J26. The reach is known of TOLD lines only: how many lines the canvas made of a word the page breaks itself the items do not say, and a reach made
   *       up from `lines` would take ink of a neighbour that stands where no line of it is. To undo: no way without the canvas's own count.
   *  J27. Each line's letters stand in its em, not in its whole line box: the air of a line box holds no ink of that word, and a neighbour's own ink
   *       may stand in it. To undo: begin at the first line's box top and end at the last line's box foot.
   *  J29. Across is not built: the painter shrinks a word to its room's width, so no word stands past its room across.
   */
  const spillOf = (it) => {
    const r = it.rect, lines = it.told?.length ?? 0;
    if (lines < 1 || !(it.sizePx > 0)) return [];
    const line = Math.max(it.lineHeight ?? 1, 1) * it.sizePx;
    let block = lines * line, em = it.sizePx;
    if (it.lines > 1) { const most = Math.max(r.height, it.sizePx * it.lines); if (block > most) { em *= most / block; block = most; } }
    const high = block - (block / lines - em);
    if (high <= r.height) return [];
    const top = it.valign === 'top' ? r.y + (block / lines - em) / 2 : it.valign === 'bottom' ? r.y + r.height - (block / lines - em) / 2 - high : r.y + r.height / 2 - high / 2;
    const out = [];
    if (top < r.y) out.push({ x: r.x, y: top, width: r.width, height: r.y - top });
    if (top + high > r.y + r.height) out.push({ x: r.x, y: r.y + r.height, width: r.width, height: top + high - r.y - r.height });
    return out;
  };
  /** THE INK AND THE FACE OF EVERY WORD of `items`, from the picture with its words (`A`) and the same picture with none (`B`): the measure itself, whoever drew the two. */
  const inksOf = (A, B, items) => {
    const W = A.width, H = A.height, a = A.data, b = B.data;
    const texts = items.map((it, n) => ({ it, n })).filter(({ it }) => it.kind === 'text' && /\S/.test(it.text) && it.alpha > 0);
    const inks = [];
    // The thing each word stands on: the last thing drawn before it that holds the middle of its room (-1 where none).
    const stands = {};
    for (const { it, n } of texts) {
      stands[n] = -1;
      for (let q = n - 1; q >= 0 && stands[n] < 0; q -= 1) { const c = items[q]; if (c.kind !== 'text' && (c.alpha ?? 1) > 0 && c.rect.x <= it.rect.x + it.rect.width / 2 && c.rect.x + c.rect.width >= it.rect.x + it.rect.width / 2 && c.rect.y <= it.rect.y + it.rect.height / 2 && c.rect.y + c.rect.height >= it.rect.y + it.rect.height / 2) stands[n] = q; }
    }
    for (const { it, n } of texts) {
      const m = Math.ceil(Math.max(6, 0.3 * it.sizePx));
      let x0 = Math.floor(it.rect.x - m), y0 = Math.floor(it.rect.y - m), x1 = Math.ceil(it.rect.x + it.rect.width + m), y1 = Math.ceil(it.rect.y + it.rect.height + m);
      if (it.clip) { x0 = Math.max(x0, Math.floor(it.clip.x)); y0 = Math.max(y0, Math.floor(it.clip.y)); x1 = Math.min(x1, Math.ceil(it.clip.x + it.clip.width)); y1 = Math.min(y1, Math.ceil(it.clip.y + it.clip.height)); }
      x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1);
      if (x1 <= x0 || y1 <= y0) { inks.push({ n, out: true }); continue; }
      // The rooms of the other words that reach into the margin: their ink is not this word's.
      const others = texts.filter((t) => t.n !== n).map((t) => t.it.rect).filter((r) => r.x < x1 && r.x + r.width > x0 && r.y < y1 && r.y + r.height > y0);
      // WHERE ANOTHER WORD'S LINES LEAVE ITS ROOM (row O2967: a name told on two lines in a room one line high, its first line over its room on the plate of
      // the badge word above it, read as that word's ink): what of its lines stands over and under its room (`spillOf`), where it reaches into the margin.
      const spills = texts.filter((t) => t.n !== n).flatMap((t) => spillOf(t.it)).filter((r) => r.x < x1 && r.x + r.width > x0 && r.y < y1 && r.y + r.height > y0);
      const own = it.rect;
      // A WORD LAID OVER OTHER WORDS (a tooltip over the rows it tells of): where its room reaches past the thing it stands on (the last thing drawn
      // before it that holds the middle of its room), the ink of a word drawn before that thing, in that word's own room, is not this word's.
      let on = -1;
      for (let q = n - 1; q >= 0 && on < 0; q -= 1) { const c = items[q]; if (c.kind !== 'text' && (c.alpha ?? 1) > 0 && c.rect.x <= own.x + own.width / 2 && c.rect.x + c.rect.width >= own.x + own.width / 2 && c.rect.y <= own.y + own.height / 2 && c.rect.y + c.rect.height >= own.y + own.height / 2) on = q; }
      const under = on < 0 ? [] : texts.filter((t) => t.n < on).map((t) => t.it.rect).filter((r) => r.x < own.x + own.width && r.x + r.width > own.x && r.y < own.y + own.height && r.y + r.height > own.y);
      const off = (x, y) => on >= 0 && !(x >= items[on].rect.x && x < items[on].rect.x + items[on].rect.width && y >= items[on].rect.y && y < items[on].rect.y + items[on].rect.height) && under.some((r) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height);
      // A WORD LAID OVER THIS ONE'S ROOM (the same tooltip, read from under it; floor reader 9's measure of Dec 10, 2026: the row "Save status" of Settings'
      // Save read by the ink of the tip "Save code copied."): the room of a word drawn later, where it lies on the thing that word stands on and that thing
      // was drawn after this word, holds that word's ink and not this one's, inside this word's own room too.
      const later = texts.filter((t) => t.n > n && stands[t.n] > n).map((t) => { const r = t.it.rect, c = items[stands[t.n]].rect; const lx = Math.max(r.x, c.x), ly = Math.max(r.y, c.y); return { x: lx, y: ly, width: Math.min(r.x + r.width, c.x + c.width) - lx, height: Math.min(r.y + r.height, c.y + c.height) - ly }; }).filter((r) => r.width > 0 && r.height > 0 && r.x < x1 && r.x + r.width > x0 && r.y < y1 && r.y + r.height > y0);
      // UNDER A SHADE (a filled shape that is no piece, part seen through, drawn after the word over its whole room): what is left of the light of the
      // word and of its ground is one less the shade's cover, of each shade in turn; the levels the measure asks of a letter and of a step of the paint
      // are that much lower, so the word is read as it would be with no shade.
      // The word's own colour is seen through the same shades: each takes it that far toward the shade's colour (a dark word on gold is darker than its
      // ground under a shade too; told by its colour as carried, it would be read as its own raised edge).
      const lum = (c) => ((c >> 16) & 255) * 0.299 + ((c >> 8) & 255) * 0.587 + (c & 255) * 0.114;
      let light = 1, seen = typeof it.color?.color === 'number' ? lum(it.color.color) : null;
      for (const c of items.slice(n + 1)) {
        const cover = c.kind === 'text' || c.piece ? 0 : (c.fill?.alpha ?? 0) * (c.alpha ?? 1);
        if (cover > 0 && cover < 1 && c.rect.x <= own.x && c.rect.y <= own.y && c.rect.x + c.rect.width >= own.x + own.width && c.rect.y + c.rect.height >= own.y + own.height) { light *= 1 - cover; if (seen !== null) seen = seen * (1 - cover) + lum(c.fill?.color ?? 0) * cover; }
      }
      const thr = Math.max(THR_LEAST, THR * light), step = Math.max(STEP_LEAST, STEP * light);
      const inOwn = (x, y) => x >= own.x && x < own.x + own.width && y >= own.y && y < own.y + own.height;
      const overl = others.filter((r) => r.x < own.x + own.width && r.x + r.width > own.x && r.y < own.y + own.height && r.y + r.height > own.y).length;
      let max = [0, 0], cnt = [0, 0], ground = 0;
      const d = new Uint8Array((x1 - x0) * (y1 - y0)), cls = new Uint8Array((x1 - x0) * (y1 - y0));
      // The pixels left to another word's lines outside its room that hold ink (`spills`): whose ink it is the pictures do not say.
      const spilt = spills.length > 0 ? new Uint8Array((x1 - x0) * (y1 - y0)) : null;
      for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
        if (!inOwn(x + 0.5, y + 0.5) && others.some((r) => x + 0.5 >= r.x && x + 0.5 < r.x + r.width && y + 0.5 >= r.y && y + 0.5 < r.y + r.height)) continue;
        // In this word's own room too: the other word's lines stand there, drawn by the painter where its room ends.
        if (spilt !== null && spills.some((r) => x + 0.5 >= r.x && x + 0.5 < r.x + r.width && y + 0.5 >= r.y && y + 0.5 < r.y + r.height)) {
          const p = (y * W + x) * 4;
          if (Math.max(Math.abs(a[p] - b[p]), Math.abs(a[p + 1] - b[p + 1]), Math.abs(a[p + 2] - b[p + 2])) > thr) spilt[(y - y0) * (x1 - x0) + (x - x0)] = 1;
          continue;
        }
        if (under.length > 0 && off(x + 0.5, y + 0.5)) continue;
        if (later.length > 0 && later.some((r) => x + 0.5 >= r.x && x + 0.5 < r.x + r.width && y + 0.5 >= r.y && y + 0.5 < r.y + r.height)) continue;
        const p = (y * W + x) * 4;
        const dd = Math.max(Math.abs(a[p] - b[p]), Math.abs(a[p + 1] - b[p + 1]), Math.abs(a[p + 2] - b[p + 2]));
        if (dd <= thr) continue;
        const k = a[p] * 0.299 + a[p + 1] * 0.587 + a[p + 2] * 0.114 >= b[p] * 0.299 + b[p + 1] * 0.587 + b[p + 2] * 0.114 ? 0 : 1;
        const q = (y - y0) * (x1 - x0) + (x - x0);
        d[q] = dd; cls[q] = k + 1; cnt[k] += 1; if (dd > max[k]) max[k] = dd;
        ground += b[p] * 0.299 + b[p + 1] * 0.587 + b[p + 2] * 0.114;
      }
      // The letters are the pixels of the word's own shade: lighter than the ground under them where its colour is, darker where it is darker; its
      // shadow or its rim is the other kind (white letters with a heavy black shade on a red button read as the shade by the count alone). Where the
      // word's colour has no pixel of its kind, the kind with more.
      const mine = seen !== null && cnt[0] + cnt[1] > 0 ? (seen >= ground / (cnt[0] + cnt[1]) ? 0 : 1) : -1;
      const k = mine >= 0 && cnt[mine] > 0 ? mine : cnt[0] >= cnt[1] ? 0 : 1;
      if (cnt[k] === 0) { inks.push({ n, none: true, overl }); continue; }
      const cut = Math.max(thr, SHARE * max[k]);
      let ix0 = 1e9, iy0 = 1e9, ix1 = -1, iy1 = -1, px = 0, touched = false;
      for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
        const q = (y - y0) * (x1 - x0) + (x - x0);
        if (cls[q] !== k + 1 || d[q] < cut) continue;
        px += 1; if (x < ix0) ix0 = x; if (x > ix1) ix1 = x; if (y < iy0) iy0 = y; if (y > iy1) iy1 = y;
        // THIS WORD'S INK MEETS INK LEFT TO ANOTHER WORD'S LINES (a pixel of the one beside a pixel of the other, corners counted): the two are not told
        // apart there, and the word is said `touched` (the judge sets it aside and says nothing of it, tests/ui/words-middle.mjs).
        // PICK J28 (row O2967; the judge says nothing false): touching ink is set aside, not guessed. A guess by colour fails where two words wear one
        // colour, a guess by joined ink where shadows join. To undo: leave `touched` unsaid, and the word is read with the ink left to it.
        if (spilt !== null && !touched) for (let j = -1; j <= 1 && !touched; j += 1) for (let i = -1; i <= 1 && !touched; i += 1) {
          const sx = x + i, sy = y + j;
          if (sx >= x0 && sx < x1 && sy >= y0 && sy < y1 && spilt[(sy - y0) * (x1 - x0) + (sx - x0)] === 1) touched = true;
        }
      }
      // The rows of the capitals' top and of the line the letters stand on, as the kit's measure takes them (tests/world/kit/lay_measure.mjs `inkOf`: the first row
      // with CAP_SHARE of the fullest row's ink, the last with BASE_SHARE of it).
      const perRow = new Map();
      for (let y = iy0; y <= iy1; y += 1) { let c = 0; for (let x = ix0; x <= ix1; x += 1) { const q = (y - y0) * (x1 - x0) + (x - x0); if (cls[q] === k + 1 && d[q] >= cut) c += 1; } perRow.set(y, c); }
      const fullest = Math.max(...perRow.values());
      let cap = iy0, base = iy1;
      // The capitals' top is the FIRST line's and the line the letters stand on is the LAST line's: where the ink is of several lines (taller than a line and a
      // half of its size), the fullest row is taken of that line alone (a short line beside a long one has no row with that share of the long one's ink: the
      // block would begin at the small letters of its first line, or end a line early).
      const several = iy1 - iy0 + 1 > it.sizePx * LINES_FROM;
      let first = fullest;
      if (several) { first = 0; for (let y = iy0; y <= iy1 && y < iy0 + it.sizePx; y += 1) first = Math.max(first, perRow.get(y)); }
      for (let y = iy0; y <= iy1; y += 1) if (perRow.get(y) >= first * CAP_SHARE) { cap = y; break; }
      let last = fullest;
      if (several) { last = 0; for (let y = iy1; y >= iy0 && y > iy1 - it.sizePx; y -= 1) last = Math.max(last, perRow.get(y)); }
      for (let y = iy1; y >= iy0; y -= 1) if (perRow.get(y) >= last * BASE_SHARE) { base = y; break; }
      // THE FOOT of the ink: the last row with CAP_SHARE of that line's fullest row, as the capitals' top is the first (a figure with a thin foot under a bar, 7,
      // has no row at its foot with BASE_SHARE of its bar's ink: tests/ui/words-middle.mjs `lineOf`; a few px of another thing under the word are no foot).
      let foot = iy1;
      for (let y = iy1; y >= iy0; y -= 1) if (perRow.get(y) >= last * CAP_SHARE) { foot = y; break; }
      // THE AIR about the ink on the picture with no word (the same file's `reach` and `faceOf`): how far the ground runs from the ink up, down, left and right
      // before the paint steps (a rim, a stud, a seal, an icon, another plate) or the picture ends.
      const smooth = (x, y, dx, dy) => { let s0 = 0, s1 = 0, s2 = 0, c = 0; for (let j = -SMOOTH; j <= SMOOTH; j += 1) { const px = x + (dy !== 0 ? j : 0), py = y + (dx !== 0 ? j : 0); if (px < 0 || py < 0 || px >= W || py >= H) continue; const p = (py * W + px) * 4; s0 += b[p]; s1 += b[p + 1]; s2 += b[p + 2]; c += 1; } return [s0 / c, s1 / c, s2 / c]; };
      const reach = (x, y, dx, dy) => {
        const behind = [smooth(x, y, dx, dy)];
        let c = 0;
        for (;;) {
          x += dx; y += dy;
          if (x < 0 || y < 0 || x >= W || y >= H || c >= FAR) break;
          const from = behind.length > WINDOW ? behind.slice(-WINDOW) : behind;
          let m0 = 0, m1 = 0, m2 = 0; for (const p of from) { m0 += p[0]; m1 += p[1]; m2 += p[2]; }
          m0 /= from.length; m1 /= from.length; m2 /= from.length;
          const p = smooth(x, y, dx, dy);
          if (Math.max(Math.abs(p[0] - m0), Math.abs(p[1] - m1), Math.abs(p[2] - m2)) > step) break;
          behind.push(p); c += 1;
        }
        return c;
      };
      const median = (list) => { const s = [...list].sort((a, z) => a - z); return s.length === 0 ? null : s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
      const mid = Math.round((iy0 + iy1) / 2);
      const stepX = Math.max(1, Math.floor((ix1 - ix0 + 1) / SAMPLES)), stepY = Math.max(1, Math.floor((iy1 - iy0 + 1) / SAMPLES));
      const ups = [], downs = [], lefts = [], rights = [];
      for (let x = ix0; x <= ix1; x += stepX) { ups.push(reach(x, mid, 0, -1)); downs.push(reach(x, mid, 0, 1)); }
      for (let y = iy0; y <= iy1; y += stepY) { lefts.push(reach(ix0, y, -1, 0)); rights.push(reach(ix1, y, 1, 0)); }
      // The face's ends: [left, top, right, bottom], the first px that is no ground (so the air is from the ink's own last px to it).
      const face = [ix0 - median(lefts), mid - median(ups), ix1 + median(rights), mid + median(downs)];
      // THE WORD'S OWN PICTURE (an icon the painter lays beside it, src/ui/beside.ts): its paint across, [left, right], read on the picture with no word. The
      // ground of each of its rows is what lies in the gap between the two; a column of the picture's box (as wide as the kit's picture of it at its height,
      // and ICON_SLACK more at its far end) holds paint where ICON_LEAST of its pixels step off that ground.
      let icon;
      const ic = it.icon;
      const shape = ic && (ic.alpha ?? 1) > 0 && (ic.side === 'left' || ic.side === 'right') ? kit[ic.piece?.part]?.size : undefined;
      if (shape !== undefined) {
        const wide = (ic.h * shape[0]) / shape[1];
        const ry0 = Math.max(0, Math.round(own.y + own.height / 2 - ic.h / 2 - (it.iconRise ?? 0))), ry1 = Math.min(H, Math.round(ry0 + ic.h));
        const left = ic.side === 'left';
        // The gap's columns: its middle half, next to the letters.
        const g0 = left ? Math.floor(ix0 - 0.75 * ic.gap) : Math.ceil(ix1 + 1 + 0.25 * ic.gap);
        const g1 = Math.max(g0 + 1, left ? Math.floor(ix0 - 0.25 * ic.gap) : Math.ceil(ix1 + 1 + 0.75 * ic.gap));
        const c0 = Math.max(0, left ? Math.floor(ix0 - ic.gap - wide - ICON_SLACK) : g1), c1 = Math.min(W, left ? g0 : Math.ceil(ix1 + 1 + ic.gap + wide + ICON_SLACK));
        let first = -1, last = -1;
        const counts = new Int32Array(Math.max(0, c1 - c0));
        for (let y = ry0; y < ry1; y += 1) {
          let s0 = 0, s1 = 0, s2 = 0, c = 0;
          for (let x = Math.max(0, g0); x < Math.min(W, g1); x += 1) { const p = (y * W + x) * 4; s0 += b[p]; s1 += b[p + 1]; s2 += b[p + 2]; c += 1; }
          if (c === 0) continue;
          for (let x = c0; x < c1; x += 1) { const p = (y * W + x) * 4; if (Math.max(Math.abs(b[p] - s0 / c), Math.abs(b[p + 1] - s1 / c), Math.abs(b[p + 2] - s2 / c)) > step) counts[x - c0] += 1; }
        }
        for (let x = c0; x < c1; x += 1) if (counts[x - c0] >= ICON_LEAST) { if (first < 0) first = x; last = x; }
        if (first >= 0) icon = [first, last + 1];
      }
      // A THING PAINTED ON THE FACE IN THE ROWS OF A SEATED WORD (a rivet, a stud; the lead's ruling of Dec 8, 2026, 1:54 AM MT, (b)), read on the picture with
      // no word for a word that carries one of the seat's icons: `stud`, the first column right of the ink where the ground ends at such a thing in a row of
      // the capitals' body. It is told from the plate's own shape (a cut corner, where the face narrows to its top and its foot): a row where the ground ends
      // further in than in a row above it AND in a row below it, by more than STUD_SHARE of the face's height.
      let stud;
      if (ic && (ic.alpha ?? 1) > 0 && seatIcons.includes(ic.piece?.part)) {
        const top = face[1] + 1, foot = face[3] - 1;
        const ends = [];
        for (let y = top; y <= foot; y += 1) ends.push(ix1 + 1 + reach(ix1, y, 1, 0));
        const above = [], below = new Array(ends.length);
        ends.forEach((e, i) => above.push(i === 0 ? e : Math.max(above[i - 1], e)));
        for (let i = ends.length - 1; i >= 0; i -= 1) below[i] = i === ends.length - 1 ? ends[i] : Math.max(below[i + 1], ends[i]);
        const least = STUD_SHARE * ends.length;
        for (let y = Math.max(top, cap); y <= Math.min(foot, base); y += 1) { const i = y - top; if (Math.min(above[i], below[i]) - ends[i] > least && (stud === undefined || ends[i] < stud)) stud = ends[i]; }
      }
      inks.push({ n, ink: [ix0, iy0, ix1 + 1, iy1 + 1], cap, base: base + 1, foot: foot + 1, px, light: k === 0, lit: light, overl, touched, edge: ix0 === x0 || iy0 === y0 || ix1 + 1 === x1 || iy1 + 1 === y1, face, icon, stud });
    }
    return { inks, W, H };
  };
  globalThis.__measure = async (id, mo, live, other, before) => {
    if (kit === null) { kit = (await (await fetch('assets/ui/kit/register.json')).json()).parts; seatIcons = Object.values(kit).find((row) => row?.seat !== undefined)?.seat?.icons ?? []; }
    await open(other[0], other[1], false, false);
    // The words of the screen shown between: one of them that the look holds too is kept by the painter and not drawn anew (tests/ui/words-middle.mjs `sharedWords`).
    const between = wordsNow();
    await open(id, mo, live, false);
    const scr = window.game.screen();
    if (scr.id !== id) return { fault: `shows ${scr.id}/${scr.moment}` };
    const A = grab();
    globalThis.__lastLook = A;
    const items = itemsNow();
    const sig = JSON.stringify(items);
    if (before === sig) return { dup: true };
    await open(other[0], other[1], false, true);
    await open(id, mo, live, true);
    const B = grab();
    const same = JSON.stringify(itemsNow()) === sig;
    globalThis.__noWords = false;
    const { inks, W, H } = inksOf(A, B, items);
    return { items, inks, same, sig, w: W, h: H, moment: scr.moment, between };
  };
  // A LOOK AS A RIDE SHOWS IT (tests/ui/words-middle-ride-check.mjs): a stored ride stands at one step in two pages, one that draws its words and one that
  // draws none from its first frame on (`__noWords` set before the ride is loaded), so no screen need be shown between and the ride is not left.
  /** `__lookNow()`: the look that stands now, drawn: its picture as a PNG's data URL, its composed items, its screen. */
  globalThis.__lookNow = async () => {
    await window.game.draw();
    const A = grab();
    globalThis.__lastLook = A;
    return { png: pad.toDataURL('image/png'), items: itemsNow(), screen: window.game.screen(), w: A.width, h: A.height };
  };
  /** `__measureGiven(png, sig)`: in the page that draws no word, the measure of the look that stands now against the picture `png` of the page that draws them. */
  globalThis.__measureGiven = async (png, sig) => {
    if (kit === null) { kit = (await (await fetch('assets/ui/kit/register.json')).json()).parts; seatIcons = Object.values(kit).find((row) => row?.seat !== undefined)?.seat?.icons ?? []; }
    await window.game.draw();
    const B = grab();
    const items = itemsNow();
    const scr = window.game.screen();
    const bitmap = await createImageBitmap(await (await fetch(png)).blob());
    if (bitmap.width !== B.width || bitmap.height !== B.height) return { fault: `the picture with its words is ${bitmap.width} by ${bitmap.height}, the one without ${B.width} by ${B.height}` };
    const with_ = document.createElement('canvas'); with_.width = B.width; with_.height = B.height;
    const c = with_.getContext('2d', { willReadFrequently: true });
    c.drawImage(bitmap, 0, 0);
    const A = c.getImageData(0, 0, B.width, B.height);
    globalThis.__lastLook = A;
    const { inks, W, H } = inksOf(A, B, items);
    return { items, inks, same: JSON.stringify(items) === sig, w: W, h: H, id: scr.id, moment: scr.moment };
  };
  globalThis.__cropLast = (x, y, width, height) => {
    const A = globalThis.__lastLook;
    const [x0, y0] = [Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y))];
    const [x1, y1] = [Math.min(A.width, Math.ceil(x + width)), Math.min(A.height, Math.ceil(y + height))];
    const piece = document.createElement('canvas');
    piece.width = Math.max(1, x1 - x0); piece.height = Math.max(1, y1 - y0);
    piece.getContext('2d').putImageData(A, -x0, -y0);
    return piece.toDataURL('image/png');
  };
})();
