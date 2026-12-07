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
  const THR = 24, SHARE = 0.3, CAP_SHARE = 0.08, BASE_SHARE = 0.35, STEP = 40, WINDOW = 12, SMOOTH = 2, FAR = 600, SAMPLES = 24;
  globalThis.__measure = async (id, mo, live, other, before) => {
    await open(other[0], other[1], false, false);
    await open(id, mo, live, false);
    const scr = window.game.screen();
    if (scr.id !== id) return { fault: `shows ${scr.id}/${scr.moment}` };
    const A = grab();
    globalThis.__lastLook = A;
    const items = JSON.parse(JSON.stringify(globalThis.__composed.items.map((it) => (it.kind === 'text' ? it : { kind: it.kind, rect: it.rect, piece: it.piece, fill: it.fill, alpha: it.alpha, clip: it.clip, turn: it.turn, well: it.well === undefined ? undefined : { piece: it.well.piece, rect: it.well.rect } }))));
    const sig = JSON.stringify(items);
    if (before === sig) return { dup: true };
    await open(other[0], other[1], false, true);
    await open(id, mo, live, true);
    const B = grab();
    const same = JSON.stringify(JSON.parse(JSON.stringify(globalThis.__composed.items.map((it) => (it.kind === 'text' ? it : { kind: it.kind, rect: it.rect, piece: it.piece, fill: it.fill, alpha: it.alpha, clip: it.clip, turn: it.turn, well: it.well === undefined ? undefined : { piece: it.well.piece, rect: it.well.rect } }))))) === sig;
    globalThis.__noWords = false;
    const W = A.width, H = A.height, a = A.data, b = B.data;
    const texts = items.map((it, n) => ({ it, n })).filter(({ it }) => it.kind === 'text' && /\S/.test(it.text) && it.alpha > 0);
    const inks = [];
    for (const { it, n } of texts) {
      const m = Math.ceil(Math.max(6, 0.3 * it.sizePx));
      let x0 = Math.floor(it.rect.x - m), y0 = Math.floor(it.rect.y - m), x1 = Math.ceil(it.rect.x + it.rect.width + m), y1 = Math.ceil(it.rect.y + it.rect.height + m);
      if (it.clip) { x0 = Math.max(x0, Math.floor(it.clip.x)); y0 = Math.max(y0, Math.floor(it.clip.y)); x1 = Math.min(x1, Math.ceil(it.clip.x + it.clip.width)); y1 = Math.min(y1, Math.ceil(it.clip.y + it.clip.height)); }
      x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1);
      if (x1 <= x0 || y1 <= y0) { inks.push({ n, out: true }); continue; }
      // The rooms of the other words that reach into the margin: their ink is not this word's.
      const others = texts.filter((t) => t.n !== n).map((t) => t.it.rect).filter((r) => r.x < x1 && r.x + r.width > x0 && r.y < y1 && r.y + r.height > y0);
      const own = it.rect;
      const inOwn = (x, y) => x >= own.x && x < own.x + own.width && y >= own.y && y < own.y + own.height;
      const overl = others.filter((r) => r.x < own.x + own.width && r.x + r.width > own.x && r.y < own.y + own.height && r.y + r.height > own.y).length;
      let max = [0, 0], cnt = [0, 0], ground = 0;
      const d = new Uint8Array((x1 - x0) * (y1 - y0)), cls = new Uint8Array((x1 - x0) * (y1 - y0));
      for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
        if (!inOwn(x + 0.5, y + 0.5) && others.some((r) => x + 0.5 >= r.x && x + 0.5 < r.x + r.width && y + 0.5 >= r.y && y + 0.5 < r.y + r.height)) continue;
        const p = (y * W + x) * 4;
        const dd = Math.max(Math.abs(a[p] - b[p]), Math.abs(a[p + 1] - b[p + 1]), Math.abs(a[p + 2] - b[p + 2]));
        if (dd <= THR) continue;
        const k = a[p] * 0.299 + a[p + 1] * 0.587 + a[p + 2] * 0.114 >= b[p] * 0.299 + b[p + 1] * 0.587 + b[p + 2] * 0.114 ? 0 : 1;
        const q = (y - y0) * (x1 - x0) + (x - x0);
        d[q] = dd; cls[q] = k + 1; cnt[k] += 1; if (dd > max[k]) max[k] = dd;
        ground += b[p] * 0.299 + b[p + 1] * 0.587 + b[p + 2] * 0.114;
      }
      // The letters are the pixels of the word's own shade: lighter than the ground under them where its colour is, darker where it is darker; its
      // shadow or its rim is the other kind (white letters with a heavy black shade on a red button read as the shade by the count alone). Where the
      // word's colour has no pixel of its kind, the kind with more.
      const c = it.color?.color;
      const mine = typeof c === 'number' && cnt[0] + cnt[1] > 0 ? (((c >> 16) & 255) * 0.299 + ((c >> 8) & 255) * 0.587 + (c & 255) * 0.114 >= ground / (cnt[0] + cnt[1]) ? 0 : 1) : -1;
      const k = mine >= 0 && cnt[mine] > 0 ? mine : cnt[0] >= cnt[1] ? 0 : 1;
      if (cnt[k] === 0) { inks.push({ n, none: true, overl }); continue; }
      const cut = Math.max(THR, SHARE * max[k]);
      let ix0 = 1e9, iy0 = 1e9, ix1 = -1, iy1 = -1, px = 0;
      for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
        const q = (y - y0) * (x1 - x0) + (x - x0);
        if (cls[q] !== k + 1 || d[q] < cut) continue;
        px += 1; if (x < ix0) ix0 = x; if (x > ix1) ix1 = x; if (y < iy0) iy0 = y; if (y > iy1) iy1 = y;
      }
      // The rows of the capitals' top and of the line the letters stand on, as the kit's measure takes them (tests/world/kit/lay_measure.mjs `inkOf`: the first row
      // with CAP_SHARE of the fullest row's ink, the last with BASE_SHARE of it).
      const perRow = new Map();
      for (let y = iy0; y <= iy1; y += 1) { let c = 0; for (let x = ix0; x <= ix1; x += 1) { const q = (y - y0) * (x1 - x0) + (x - x0); if (cls[q] === k + 1 && d[q] >= cut) c += 1; } perRow.set(y, c); }
      const fullest = Math.max(...perRow.values());
      let cap = iy0, base = iy1;
      for (let y = iy0; y <= iy1; y += 1) if (perRow.get(y) >= fullest * CAP_SHARE) { cap = y; break; }
      for (let y = iy1; y >= iy0; y -= 1) if (perRow.get(y) >= fullest * BASE_SHARE) { base = y; break; }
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
          if (Math.max(Math.abs(p[0] - m0), Math.abs(p[1] - m1), Math.abs(p[2] - m2)) > STEP) break;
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
      inks.push({ n, ink: [ix0, iy0, ix1 + 1, iy1 + 1], cap, base: base + 1, px, light: k === 0, overl, edge: ix0 === x0 || iy0 === y0 || ix1 + 1 === x1 || iy1 + 1 === y1, face });
    }
    return { items, inks, same, sig, w: W, h: H, moment: scr.moment };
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
