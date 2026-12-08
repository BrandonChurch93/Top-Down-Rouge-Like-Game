// THE STILLS OF THE ROW OF STATUS MARKS OVER A FOE IN THE GAME ITSELF, FROM A RIDE OF THE RULES (the lead's
// order of Dec 8, 2026, 8:57 AM MT: "a still of a real ride with marked foes in the four windows"; his
// addition of 10:03 AM MT: "the step before the Revive prompt opens, the first step under it and the step it
// closes, on a body that bears a health mark and a row ... do the rows hop?"):
//   node src/world/marks/dev/status-ride-still.mjs --window <wide|ipad|phoneUpright|phoneSideways>
//        [--level <id>] [--starter <weapon id>] [--want <weapon id>[,...]] [--steer <none|east|west|south|north|flee|hunt> [--stand <tick>]] [--seed <n>] [--dist <folder>] [--out <folder>] [--name <word>]
//        --probe [--ticks <n>] [--every <n>] [--apart <radii>]   what the ride holds, a line every so many ticks, and the ticks at which a marked elite stands apart from the knight; no still
//        --at <tick>[,<tick>...]                  the stills of those ticks
//        --revive [--open <tick>]                 the ride to the Revive prompt; with --open, its three stills
//        [--twins]                                with --at or --revive --open: each still again with no row, with the row by code, and once more as it ships (MARKS 167; the hook build alone)
//        --at <tick>[,...] --hides [--near <radii>] [--shapes <look>[,...]]   WHAT HIDES A ROW AT THE KNIGHT (MARKS 167): see below; the hook build alone
//        --at <tick>[,...] --sizes <n|own>[,...] --clip <x,y,w,h>[;...] [--each] [--bodies]
//                                                 THE SHEET OF THE SIZES (MARKS 166): see below; a build with the throwaway hook alone
// The built game's own page (dist/, tools/browser.mjs: serveDist and launch; `npm run build` first), in its
// capture mode. NOTHING OF A MARK IS SET BY HAND: the knight's weapons lay the statuses by the rules
// (Enemy.shown), the scene lists the row and the marks' painter lays it.
//
// THE START is the Ride screen's own (Core.rideAt: "as the Ride screen's own deed begins it"), and where a word
// below asks it, the SAME start begun anew (Core.startRun, with the seed and the cap row of the first) with
//   --starter: another starter weapon in its loadout (a choice of the Loadout screen);
//   --revive:  the revive bought (RunStart.purchases.revive: a purchase of the shop).
// Without --revive the knight is kept alive by the rules' own test switch (Core.rideAt's second word,
// RunStart.keptAlive: his health never falls under 1), so that a knight no one steers lives to meet marked
// foes: the stills say so. With --revive the switch is off: he dies by the rules and the prompt is the rules'.
// A card is pressed where an overlay asks one (the first that can be pressed; with `--want <weapon>[,...]`
// at a Level up hand the card of a weapon wanted, where the hand holds one: a choice of the player's); `--steer` is the one input of
// the stick, queued once at the start. `--steer flee --stand <tick>`: the stick is held AWAY FROM THE FOES
// (from each by how near it is), a new steer queued where the way changes, and from the tick of `--stand` it
// is let go. `--steer hunt`: the stick is held away from the foes until a body of another form than `regular`
// stands, and from then AT that body, to within `NEAR_RADII` of its own radius: so that a knight who can die
// lives until an elite has come, marks it, and falls beside it.
//
// THE THREE STILLS OF THE PROMPT (--revive --open <tick>, the tick the probe told): the step before the
// prompt opens, the first step under it, and, Rise again pressed, the first step with no overlay.
//
// THE STILLS OF THE SIZES (--sizes with --at and --clip; MARKS 166, the lead's order of Dec 8, 2026, 10:53 AM
// MT: "a plain foes mark at 16, 24 and 32 px ... the two moments of your ride"): at each tick the SAME step
// drawn again and again, the part of the stage `--clip` names for that tick (x, y, breadth, height, in the
// stage's pixels), each drawing with another word handed to the marks' painter:
//   none            no row (and `none-again` at the end: the proof that a step drawn twice is one picture)
//   all-<size>      every row, the mark over a PLAIN foe at the chip's size times <size>, or `own`, the mark's own
//   only-<id>-<size>  with --each: the row of that marked plain body alone, for each inside the clip
//   ships           as the game ships: no word handed, the size by the painter's own rule (MARKS 169: the sheet
//                   proves from it which of the sizes the rule gives in that window)
//   nobodies        with --bodies: no row and no body (the bodies' painters set to nothing, then set back)
// THIS NEEDS A BUILD THAT IS NEVER COMMITTED: the throwaway hook of dev/status-size-probe.patch.txt in
// status-item.ts (globalThis.__marksProbe, __marksBodies) on a throwaway union with the scene's piece. On the
// game's own build the tool stops: it holds no such hook.
//
// THE TWINS OF A STILL (--twins; MARKS 167, the lead's order of Dec 8, 2026, 10:53 AM MT: "no row drawn under
// the prompt (0 pixels differ from the still without rows)", and 11:17 AM: "the register read in the place of
// the stand-in"): the SAME step drawn four times, the whole stage each time:
//   (no word)   the game as it ships: the row as the painter lays it
//   -norow      no row at all (the hook's `off`)
//   -code       every row by code, the stand-in, though the register holds the frames (the hook's `code`)
//   -only-<id>  the row of that one marked body of another form than `regular` alone (the hook's `only`)
//   -again      as it ships once more: the proof that a step drawn twice is one picture
// The hook is that of dev/status-size-probe.patch.txt with one word more (`code`: pictured() answers no);
// never committed. On the game's own build the tool stops.
//
// WHAT HIDES A ROW AT THE KNIGHT (--hides with --at; MARKS 167, the lead's question of Dec 8, 2026, 11:41 AM
// MT: "which of the two hides the rows of the foes at the knight, his own item or the fire"): for each marked
// body that stands inside the stage within `--near` of its own radii of the knight, the SAME step is drawn
// with that body's row alone and with no row, and the pixels that differ are counted: the pixels of the row
// that are SEEN. This four times: the picture as it is; the knight's own item not drawn (the line `rider`
// of the register set to nothing by the hook, then set back); the shapes of his weapons not drawn (the lines
// `shape` of the weapons he holds and of `--shapes`); both not drawn. What a thing hides of the row is what
// more of the row is seen without it. One cut of the stage round the knight for each of the four, every row
// drawn. A row's pixel that has the colour of what lies under it is not counted: STATED, the tool's read.
//
// For each still: <out>/<name>-<window>-t<tick>.png, the whole stage at its own pixels, and beside the
// stills <out>/<name>-<window>.json: the tick, the overlay, the weapons held, and every foe that shows one of
// the five statuses of a row: its id, body, form, the statuses shown, its place and its radius on the stage in
// pixels and whether its middle lies inside the stage. Every figure of it is a tool's: STATED.
// Drawn in software (SwiftShader); a real GPU is UNKNOWN.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openTs } from '../../../../tools/load-ts.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const { launch, serveDist } = await import(`${ROOT}/tools/browser.mjs`);
const args = process.argv.slice(2);
const arg = (name, or) => { const i = args.indexOf(`--${name}`); return i < 0 ? or : args[i + 1]; };
const has = (name) => args.includes(`--${name}`);
const windowName = arg('window', 'wide');
const level = arg('level', null);
const starter = arg('starter', null);
const steer = arg('steer', 'none');
const seed = Number(arg('seed', '1'));
const dist = resolve(ROOT, arg('dist', 'dist'));
const out = resolve(ROOT, arg('out', 'out/work/marks/status-ride'));
const name = arg('name', 'ride');
const probe = has('probe');
const revive = has('revive');
const open = arg('open', null) === null ? null : Number(arg('open'));
const at = arg('at', null) === null ? [] : String(arg('at')).split(',').map(Number);
/** The sheet of the sizes: the sizes asked (a count of the chip's size, or `own`), the clip of each tick, and whether each row alone and the bodies are drawn. */
const sizes = arg('sizes', null) === null ? null : String(arg('sizes')).split(',').map((w) => (w === 'own' ? 'own' : Number(w)));
const clips = arg('clip', null) === null ? [] : String(arg('clip')).split(';').map((c) => c.split(',').map(Number));
const each = has('each');
const twins = has('twins');
const hides = has('hides');
/** The tool's own: a body within this many of its own radii of the knight is AT the knight (`--near`). */
const NEAR_HIDES = Number(arg('near', '2.5'));
/** More looks of the kind `shape` whose painters `--hides` sets to nothing, beside the weapons held (words of src/scenes/level/kinds.ts). */
const moreShapes = arg('shapes', null) === null ? [] : String(arg('shapes')).split(',');
/** The tool's own: half the side of the cut round the knight, in the stage's pixels (a cut of a sheet, no size of the game). */
const CUT_HALF = Number(arg('cut', '160'));
/** The weapons wanted at a Level up hand, in the order of the wish (ids of src/data/weapons.json: words, no number). */
const want = arg('want', null) === null ? [] : String(arg('want')).split(',');
const bodies = has('bodies');
if (sizes !== null && (at.length === 0 || clips.length !== at.length || clips.some((c) => c.length !== 4 || c.some((n) => !Number.isFinite(n))))) throw new Error('--sizes needs --at and a --clip x,y,w,h for each tick');
/** The tool's own bounds, no number of the game: how many ticks a probe rides, and how often it says a line. */
const ticks = Number(arg('ticks', '6000'));
const every = Number(arg('every', '120'));
/** The ways the knight is steered: a direction alone, as the page's steer reads it (no number of the game). */
const WAYS = { none: [0, 0], east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1], flee: [0, 0], hunt: [0, 0] };
/** The tool's own: the knight steered at a body stops within this many of the body's own radius. */
const NEAR_RADII = 2;
/** The tool's own: a marked elite is told as APART from the knight from this many of its own radii (`--apart`). */
const APART = Number(arg('apart', '4'));
/** The form of a foe that is no elite (src/sim/contract/types.ts, EnemyForm): a word, no number. */
const PLAIN = 'regular';
const stand = arg('stand', null) === null ? null : Number(arg('stand'));
if (!(steer in WAYS)) throw new Error(`There is no way "${steer}": ${Object.keys(WAYS).join(', ')}`);
/** How far off the place steered to lies, in the page's own units: far enough to be a direction alone. */
const FAR = 1000;
/** The five statuses of a row, in the row's order (src/world/marks/status-words.ts, STATUS_MARK_LOOKS: read from the module). */
const ts = await openTs();
let STATUS_MARK_LOOKS;
/** The register's word for every look, every form (src/world/sheets/words.ts, ANY: read from the module). */
let ANY;
try { ({ STATUS_MARK_LOOKS } = await ts.load('src/world/marks/status-words.ts')); ({ ANY } = await ts.load('src/world/sheets/words.ts')); } finally { await ts.close(); }
/** The controls of the prompt (src/ui/binders/revive_prompt.ts, RISE): the id of a control, no number. */
const RISE = 'run.revive.rise';
mkdirSync(out, { recursive: true });

const site = await serveDist(dist);
const { browser, version, drawing } = await launch({});
try {
  // The page sizes its own stage from the window it is asked; the viewport here is the browser's alone.
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=capture&window=${windowName}&scene=game`);
  const rode = await page.evaluate(async ({ level, starter, seed, revive, probe, open, at, ticks, every, way, WORDS, RISE, flee, hunt, stand, FAR, NEAR_RADII, PLAIN, APART, sizes, clips, each, bodies, twins, want, hides, NEAR_HIDES, moreShapes, CUT_HALF, ANY }) => {
    await window.showcase.ready;
    const g = window.game;
    g.core.seedNextRun(seed);
    // The Ride screen's own start; kept alive but where the prompt is asked.
    const first = level ?? null;
    if (first === null) throw new Error('--level is needed: the id of a level, as the rules name it');
    g.core.rideAt(first, !revive);
    if (starter !== null || revive) {
      const meta = g.state().meta;
      const start = structuredClone(meta.start);
      if (starter !== null) start.loadout.starter = starter;
      if (revive) start.purchases.revive = true;
      g.core.startRun(start, meta.seed, g.core.capRow());
    }
    g.queueInputs([{ type: 'steer', x: way[0], y: way[1], tick: g.state().clock.tick + 1 }]);
    const stage = document.getElementById('stage');
    // A card is pressed where an overlay asks one: a card of a hand, else the first control that can be
    // pressed (a chest's). The screen of an overlay is laid at a drawing (Game.draw waits for a layout asked
    // for), so one drawing is made at each overlay's first step: its controls stand from then.
    let laidAt = -1;
    const took = [];
    const press = async () => {
      const overlay = g.state().run.overlay;
      if (overlay === null || overlay.kind === 'revive') return;
      const tick = g.state().clock.tick;
      if (laidAt !== tick) { laidAt = tick; await g.draw(); }
      const can = g.controls().filter((x) => x.enabled && x.id !== 'pause');
      // --want: at a hand the card of a weapon wanted, the first of the words that the hand holds (a new one
      // before one held already); else, as ever, the first card.
      let wanted;
      if (overlay.kind === 'hand') {
        const cards = can.filter((x) => x.id.startsWith('card:'));
        for (const isNew of [true, false]) for (const w of want) {
          const i = overlay.cards.findIndex((k) => k.kind === 'weapon' && k.item === w && k.isNew === isNew);
          if (wanted === undefined && i >= 0) wanted = cards.find((x) => x.id === `card:${i}`);
        }
      }
      const c = wanted ?? (overlay.kind === 'hand' ? can.find((x) => x.id.startsWith('card:')) : can[0]);
      if (c === undefined) return;
      g.pressControl(c.id);
      // The card pressed at a hand, said once (a press before the hand's gate is refused and pressed anew: the same card).
      if (overlay.kind === 'hand' && took.every((t) => t.handNo !== overlay.handNo)) took.push({ tick, handNo: overlay.handNo, hand: overlay.cards.map((k) => `${k.item ?? k.kind}${k.isNew ? '*' : ''}`).join(' '), pressed: c.id, wanted: wanted !== undefined });
    };
    const facts = () => {
      const st = g.state(); const v = st.view;
      const perL = stage.width / v.w;
      const px = (p) => ({ x: (p.x - (v.x - v.w / 2)) * perL, y: (p.y - (v.y - v.h / 2)) * perL });
      const marked = st.enemies.filter((e) => !e.gone && (e.shown ?? []).some((s) => WORDS.includes(s))).map((e) => {
        const p = px(e.pos);
        return {
          id: e.id, body: e.body, form: e.form, shown: WORDS.filter((s) => (e.shown ?? []).includes(s)),
          px: { x: Math.round(p.x), y: Math.round(p.y) }, at: { x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100 }, radiusPx: Math.round(e.radius * perL),
          inside: p.x >= 0 && p.x < stage.width && p.y >= 0 && p.y < stage.height,
          // How far it stands from the knight, in its own radii (the tool's read: a row over a body that stands on the knight reads as the knight's).
          apart: Math.round((Math.hypot(e.pos.x - st.rider.pos.x, e.pos.y - st.rider.pos.y) / e.radius) * 10) / 10,
        };
      });
      const forms = {};
      for (const e of st.enemies) if (!e.gone) forms[e.form] = (forms[e.form] ?? 0) + 1;
      return {
        tick: st.clock.tick, overlay: st.run.overlay === null ? null : st.run.overlay.kind, ended: st.run.end ?? null,
        width: stage.width, height: stage.height, pxPerL: perL,
        weapons: st.build.weapons.map((w) => w.item), keptAlive: st.meta.start.keptAlive === true, reviveBought: st.meta.start.purchases.revive === true,
        starter: st.meta.start.loadout.starter, level: String(st.meta.start.level), seed: st.meta.seed,
        riderPx: px(st.rider.pos), riderHealth: [st.rider.hp, st.rider.maxHp], revivesLeft: st.rider.reviveLeft,
        foes: st.enemies.filter((e) => !e.gone).length, forms, marked,
      };
    };
    const snapOne = async (label, twin, word) => {
      if (word === null) delete window.__marksProbe; else window.__marksProbe = word;
      await g.draw({ alpha: 1 });
      delete window.__marksProbe;
      return { label, twin, ...facts(), url: stage.toDataURL('image/png') };
    };
    // One still, or with --twins the four of the same step (the hook build alone).
    const snap = async (label) => {
      if (!twins) return [await snapOne(label, null, null)];
      if (typeof window.__marksBodies !== 'function') throw new Error('this build holds no hook: --twins needs the throwaway union with the hook of dev/status-size-probe.patch.txt');
      const all = [await snapOne(label, null, null), await snapOne(label, 'norow', { off: true }), await snapOne(label, 'code', { code: true })];
      // The row of each marked body of another form than `regular`, alone: where its row lies is read from it.
      for (const m of facts().marked) if (m.form !== PLAIN && m.inside) all.push(await snapOne(label, `only-${m.id}`, { only: m.id }));
      all.push(await snapOne(label, 'again', null));
      return all;
    };
    // The stick held away from the foes: from each by how near it is; let go from the tick of `stand`.
    let held = [0, 0];
    const stick = () => {
      if (!flee) return;
      const st = g.state();
      let x = 0; let y = 0;
      const prey = hunt ? st.enemies.find((e) => !e.gone && e.form !== PLAIN) : undefined;
      if (prey !== undefined) {
        const dx = prey.pos.x - st.rider.pos.x; const dy = prey.pos.y - st.rider.pos.y;
        if (Math.hypot(dx, dy) > prey.radius * NEAR_RADII) { x = dx; y = dy; }
      } else if (stand === null || st.clock.tick < stand) {
        for (const e of st.enemies) {
          if (e.gone) continue;
          const dx = st.rider.pos.x - e.pos.x; const dy = st.rider.pos.y - e.pos.y; const d2 = dx * dx + dy * dy;
          if (d2 > 0) { x += dx / d2; y += dy / d2; }
        }
      }
      const d = Math.hypot(x, y);
      const sx = d > 0 ? Math.round((x / d) * FAR) : 0; const sy = d > 0 ? Math.round((y / d) * FAR) : 0;
      if (sx !== held[0] || sy !== held[1]) { held = [sx, sy]; g.queueInputs([{ type: 'steer', x: sx, y: sy, tick: st.clock.tick + 1 }]); }
    };
    const step = async () => { stick(); g.advance(1); await press(); };
    const lines = [];
    const stills = [];
    if (probe || (revive && open === null)) {
      let openedAt = null;
      const aparts = [];
      for (let n = 0; n < ticks; n++) {
        await step();
        const f = facts();
        if (f.tick % every === 0 || f.overlay === 'revive' || f.ended !== null) lines.push(f);
        // The ticks at which a marked body of another form than `regular` stands inside the stage and APART from the knight.
        const off = f.marked.filter((m) => m.inside && m.form !== PLAIN && m.apart >= APART);
        if (off.length > 0 && f.overlay === null) aparts.push({ tick: f.tick, inside: f.marked.filter((m) => m.inside).length, who: off.map((m) => `${m.form}#${m.id}[${m.shown.join(' ')}] ${m.apart}`).join(' ') });
        if (f.overlay === 'revive') { openedAt = f.tick; break; }
        if (f.ended !== null) break;
      }
      await g.draw();
      return { lines, stills, openedAt, aparts, took, last: { ...facts(), controls: g.controls().map((x) => `${x.id}${x.enabled ? '' : '(off)'}`) } };
    }
    if (revive) {
      // The step before, the first step under the prompt, and the step it closes.
      while (g.state().clock.tick < open - 1) { await step(); if (g.state().run.end !== null) throw new Error('the run ended before the tick asked'); }
      if (g.state().run.overlay !== null) throw new Error(`an overlay stands at the step before the tick asked: ${g.state().run.overlay.kind}`);
      stills.push(...await snap('before'));
      await step();
      if (g.state().run.overlay === null || g.state().run.overlay.kind !== 'revive') throw new Error('the prompt did not open at the tick asked');
      stills.push(...await snap('open'));
      // The prompt takes no press at once (the rules' own delay of an overlay's input): pressed anew, a step
      // of the page between, until it is taken.
      let taken = false;
      for (let n = 0; n < ticks && !taken; n++) { taken = g.pressControl(RISE); if (!taken) g.advance(1); }
      if (!taken) throw new Error('Rise again could not be pressed');
      for (let n = 0; n < ticks && g.state().run.overlay !== null; n++) g.advance(1);
      if (g.state().run.overlay !== null) throw new Error('the prompt did not close');
      stills.push(...await snap('closed'));
      return { lines, stills, openedAt: open };
    }
    for (let k = 0; k < at.length; k++) {
      const t = at[k];
      while (g.state().clock.tick < t) { await step(); if (g.state().run.end !== null) throw new Error('the run ended before the tick asked'); }
      if (hides) {
        if (typeof window.__marksLines !== 'function') throw new Error('this build holds no hook: --hides needs the throwaway union with the hook of dev/status-size-probe.patch.txt');
        const f = facts();
        const near = f.marked.filter((m) => m.inside && m.apart <= NEAR_HIDES);
        const two = document.createElement('canvas'); two.width = stage.width; two.height = stage.height;
        const ctx = two.getContext('2d', { willReadFrequently: true });
        const grab = async (word) => {
          if (word === null) delete window.__marksProbe; else window.__marksProbe = word;
          await g.draw({ alpha: 1 });
          delete window.__marksProbe;
          ctx.clearRect(0, 0, two.width, two.height); ctx.drawImage(stage, 0, 0);
          return ctx.getImageData(0, 0, two.width, two.height).data;
        };
        const differ = (a, b) => {
          let n = 0; let x0 = two.width; let y0 = two.height; let x1 = -1; let y1 = -1;
          for (let i = 0; i < a.length; i += 4) {
            if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2] && a[i + 3] === b[i + 3]) continue;
            n++; const x = (i / 4) % two.width; const y = Math.floor(i / 4 / two.width);
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
          return { n, box: n === 0 ? null : [x0, y0, x1, y1] };
        };
        const cut = () => {
          const c = document.createElement('canvas'); c.width = CUT_HALF * 2; c.height = CUT_HALF * 2;
          c.getContext('2d').drawImage(stage, -(Math.round(f.riderPx.x) - CUT_HALF), -(Math.round(f.riderPx.y) - CUT_HALF));
          return c.toDataURL('image/png');
        };
        const rider = [['rider', ANY, ANY]];
        const shapes = [...new Set([...f.weapons, ...moreShapes])].map((look) => ['shape', look, ANY]);
        const states = [['as it is', []], ['the knight not drawn', rider], ['his weapons\' shapes not drawn', shapes], ['neither drawn', [...rider, ...shapes]]];
        const rows = [];
        for (const [state, lines] of states) {
          const off = window.__marksLines(lines, false);
          const none = await grab({ off: true });
          const seen = [];
          for (const m of near) seen.push({ id: m.id, form: m.form, shown: m.shown, apart: m.apart, ...differ(await grab({ only: m.id }), none) });
          await grab(null);
          const url = cut();
          const on = window.__marksLines(lines, true);
          rows.push({ state, off, on: on.length, seen, url });
        }
        // The picture as it is, once more: the lines set back draw the first picture again.
        const first = await grab(null); const again = await grab(null);
        stills.push({ label: `t${t}`, ...f, hides: rows, sameAgain: differ(first, again).n, near: near.length });
        continue;
      }
      if (sizes === null) { stills.push(...await snap(`t${t}`)); continue; }
      // The sheet of the sizes: the same step drawn with one word after another, the clip of each drawing.
      if (typeof window.__marksBodies !== 'function') throw new Error('this build holds no hook of the sizes: build the throwaway union with dev/status-size-probe.patch.txt');
      const [cx, cy, cw, ch] = clips[k];
      const shot = async (label, word) => {
        window.__marksProbe = word;
        await g.draw({ alpha: 1 });
        const c = document.createElement('canvas'); c.width = cw; c.height = ch;
        c.getContext('2d').drawImage(stage, -cx, -cy);
        return { label, url: c.toDataURL('image/png') };
      };
      const f = facts();
      const inClip = (m) => m.px.x >= cx && m.px.x < cx + cw && m.px.y >= cy && m.px.y < cy + ch;
      const shots = [await shot('none', { off: true })];
      for (const size of sizes) {
        shots.push(await shot(`all-${size}`, { times: size }));
        if (each) for (const m of f.marked) if (inClip(m)) shots.push(await shot(`only-${m.id}-${size}`, { times: size, only: m.id }));
      }
      // As it ships: no word handed, the painter's own rule (MARKS 169).
      shots.push(await shot('ships', {}));
      let bodiesOff = null;
      if (bodies) {
        const st = g.state();
        const pairs = [...new Set(st.enemies.filter((e) => !e.gone).map((e) => `${e.body}|${e.form}`))].map((w) => w.split('|'));
        const off = window.__marksBodies(pairs, false);
        shots.push(await shot('nobodies', { off: true }));
        const on = window.__marksBodies(pairs, true);
        bodiesOff = { pairs: pairs.length, off, on };
      }
      shots.push(await shot('none-again', { off: true }));
      delete window.__marksProbe;
      stills.push({ label: `t${t}`, ...f, clip: [cx, cy, cw, ch], bodiesOff, shots });
    }
    return { lines, stills, openedAt: null, took };
  }, { level, starter, seed, revive, probe, open, at, ticks, every, way: WAYS[steer].map((n) => n * FAR), WORDS: [...STATUS_MARK_LOOKS], RISE, flee: steer === 'flee' || steer === 'hunt', hunt: steer === 'hunt', stand, FAR, NEAR_RADII, PLAIN, APART, sizes, clips, each, bodies, twins, want, hides, NEAR_HIDES, moreShapes, CUT_HALF, ANY });
  const say = (f) => `tick ${f.tick}, overlay ${f.overlay ?? 'none'}, health ${f.riderHealth.join(' of ')}, weapons ${f.weapons.join(' ')}, foes ${f.foes} (${Object.entries(f.forms).map(([k, n]) => `${k} ${n}`).join(', ')}), marked ${f.marked.length}, inside ${f.marked.filter((m) => m.inside).length}: ${f.marked.filter((m) => m.inside).sort((a, b) => Number(a.form === PLAIN) - Number(b.form === PLAIN)).slice(0, 12).map((m) => `${m.form}#${m.id}[${m.shown.join(' ')}]`).join(' ')}`;
  for (const f of rode.lines) console.log(`status ride: ${say(f)}`);
  if (rode.aparts !== undefined) {
    // The runs of such ticks, each with its tick of the most marked foes inside the stage.
    const runs = [];
    for (const a of rode.aparts) {
      const run = runs[runs.length - 1];
      if (run !== undefined && a.tick - run.to <= 1) { run.to = a.tick; if (a.inside > run.best.inside) run.best = a; } else runs.push({ from: a.tick, to: a.tick, best: a });
    }
    for (const r of runs) console.log(`status ride: a marked elite apart from the knight, ticks ${r.from} to ${r.to}; the most marked inside at tick ${r.best.tick}: ${r.best.inside} (${r.best.who})`);
  }
  for (const t of rode.took ?? []) console.log(`status ride: at tick ${t.tick} the hand ${t.handNo}: ${t.hand} (a star: new to the build): pressed ${t.pressed}${t.wanted ? ', a weapon wanted' : ''}`);
  if (rode.last !== undefined) console.log(`status ride: the last step: ${say(rode.last)}; ended ${JSON.stringify(rode.last.ended)}; the controls that can be pressed: ${rode.last.controls.join(' ')}`);
  if (rode.openedAt !== null && rode.stills.length === 0) console.log(`status ride: the Revive prompt opened at tick ${rode.openedAt}`);
  const rows = rode.stills.map((s) => {
    if (s.hides !== undefined) {
      // What hides a row at the knight: the counts, and a cut round the knight for each of the four.
      const hid = s.hides.map((h, i) => {
        const file = `${out}/${name}-${windowName}-t${s.tick}-hides-${i}.png`;
        writeFileSync(file, Buffer.from(h.url.split(',')[1], 'base64'));
        console.log(`status ride hides: tick ${s.tick}, ${h.state}: lines set to nothing ${h.off.length} (${h.off.join(' ')}), set back ${h.on}; ${h.seen.map((x) => `${x.form}#${x.id}[${x.shown.join(' ')}] at ${x.apart} radii: ${x.n} px of its row seen`).join('; ')}`);
        return { state: h.state, off: h.off, on: h.on, seen: h.seen, file };
      });
      console.log(`status ride hides: tick ${s.tick}: ${s.near} marked bodies at the knight; the picture drawn twice at the end differs in ${s.sameAgain} px; ${say(s)}`);
      return { ...s, hides: hid };
    }
    if (s.shots !== undefined) {
      // The sheet of the sizes: a file a drawing, the clip alone.
      const { shots, ...rest } = s;
      const files = shots.map((x) => {
        const file = `${out}/${name}-${windowName}-t${s.tick}-${x.label}.png`;
        writeFileSync(file, Buffer.from(x.url.split(',')[1], 'base64'));
        return { label: x.label, file };
      });
      console.log(`status ride sizes: ${files.length} drawings of tick ${s.tick}, the clip ${s.clip.join(',')}, ${say(s)}${s.bodiesOff ? `; bodies' painters set to nothing ${s.bodiesOff.off} of ${s.bodiesOff.pairs}, set back ${s.bodiesOff.on}` : ''}`);
      return { ...rest, shots: files };
    }
    const { url, ...rest } = s;
    const file = `${out}/${name}-${windowName}-${s.label === 'before' || s.label === 'open' || s.label === 'closed' ? `${s.label}-` : ''}t${s.tick}${s.twin ? `-${s.twin}` : ''}.png`;
    writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(`status ride still: ${file} ${s.width}x${s.height}, ${say(s)}`);
    return { file, ...rest };
  });
  if (rows.length > 0) writeFileSync(`${out}/${name}-${windowName}.json`, `${JSON.stringify({ window: windowName, level, starter, steer, seed, revive, dist, browser: version, drawing, stills: rows }, null, 2)}\n`);
  if (rode.lines.length > 0) writeFileSync(`${out}/${name}-${windowName}-probe.json`, `${JSON.stringify({ window: windowName, level, starter, steer, seed, revive, openedAt: rode.openedAt, lines: rode.lines }, null, 2)}\n`);
  console.log(`status ride: browser ${version}, drawn in ${drawing}; ${rows.length} stills in ${out}/; the page's own faults: ${faults.length}${faults.length ? ` (${faults.join(' | ')})` : ''}`);
} finally {
  await browser.close();
  await site.close();
}
