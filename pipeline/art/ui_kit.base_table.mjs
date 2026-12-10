// THE KIT'S PICTURES A RIDE HOLDS FROM ITS FIRST STEP, AS A TABLE (the lead's ask of Dec 5, 2026, 1:43 AM MT: "a
// table and no build: the base's 112 files (80.5 MB) by decoded bytes, each with the screens inside a ride that
// draw it (HUD, hand of cards, chest, pause, revive, results) or 'outside a ride alone'; and your proposal, with
// bytes, for what a ride need not hold from its first step and where it could be made ready with no picture
// standing still (a pause already open, the ride's end)").
//
//   node pipeline/art/ui_kit.base_table.mjs            writes assets-src/ui-kit/BASE-TABLE.md
//   node pipeline/art/ui_kit.base_table.mjs --check    writes nothing; exit 1 where the file is not what the kit gives now
//
// It changes nothing of the kit: it builds the kit in memory (ui_kit.mjs `build`), takes every picture the pack
// ships whose hold is `run` or that has no hold (the picture ledger counts both as the base: pipeline/
// PICTURE-MEMORY.tsv, "The base stays loaded (a pack's hold "run", or none)"), and reads on the carried layouts
// which moment of which screen names each picture, by the same walk as the kit's holds (`holdsOf`: a part, a
// placeholder that stands for a part, a role's part, an icon, a frame's floor, a track's well).
// A picture costs its width times its height times 4 bytes while it is loaded (the ledger's own rule).
//
// THE WIDEST DRAW (the lead's ask of Dec 5, 2026, 1:53 AM MT: "one more column in BASE-TABLE.md for every file,
// the widest draw in px over the four windows, the stores' sizes of section 9 and a wide window of 3840 by
// 2160, and beside it the px the file has over that; MEASURED from the layouts, the script's --check holding
// it"): measured by the game's own composer in ui_kit.base_draws.mjs, which says how and in which windows.
// Reads no clock and no random number.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { HOLDS, LAID_AS, LAYOUTS, NOT_DRAWN_YET, OVER_A_RUN, RIDE_OVER, ROOT, SRC, TALL_TABLE, EVERY_STOOD_FOR, asksOver, build, iconName, picturesOf, roledOf, sizeOf } from './ui_kit.mjs';
import { HOW, KINDS, drawsOf } from './ui_kit.base_draws.mjs';
import { ASKED } from './ui_kit.trim.mjs';

const OUT_FILE = 'BASE-TABLE.md';
const BYTES_A_PIXEL = 4;
const MB = 1_000_000; // the ledger's MB
/** Less than this of a px is no px more (a scale is a quotient of two sizes). */
const HAIR = 1e-6;

/**
 * WHEN A MOMENT OF A SCREEN STANDS IN A RIDE, earliest first. PICKS of this table, each with its place; the
 * data says which screens are of the run half (src/data/ui/screens_run.json) and the kit which of the menus half
 * stand over a run (OVER_A_RUN), but neither says whether the ride GOES under a screen, so that is read here:
 * `live`: the ride goes on under it, nothing stands still (the run half's own words: hud "Run HUD (live play)";
 *   teach_captions "Non-blocking overlay on hud, level_up and chest", its moments of the ride and of the first
 *   boss; found_banner; land_rules; boss_warning; boss_bar "Boss bar and live lord overlays"; post_revive).
 * `opens`: it opens out of live play in one step and the ride stands still under it (the hand of cards and its
 *   Banish prompt, the chest and what it opens, Pause, the Revive prompt, Controller lost; the lessons laid over
 *   the first hands and the first chest; the banner "Progress cannot be saved", which "is not drawn over live
 *   play" and stands "over a prompt", game-plan/GAME-PLAN-exact-rules.md l.131).
 * `pause`: it opens only from a Pause that already stands (the three prompts of Pause; Settings, and from it
 *   Remap keys and Credits; the other tab's notice "over Settings", src/data/ui/screens_menus.json).
 * `end`: it stands only when the ride is over (RIDE_OVER; Mount won; Upgrades and its prompts opened from
 *   Victory or Defeat).
 * A moment of a screen named in none of these stands outside a ride.
 */
const WHEN = ['live', 'opens', 'pause', 'end'];
const WHEN_SAID = {
  live: 'LIVE: the ride goes on under it',
  opens: 'OPENS OUT OF PLAY: in one step, the ride standing still under it',
  pause: 'FROM AN OPEN PAUSE only',
  end: "THE RIDE'S END only",
  none: 'OUTSIDE A RIDE ALONE: no moment of a ride names it',
};
const SCREENS_WHEN = {
  live: ['hud', 'found_banner', 'land_rules', 'boss_warning', 'boss_bar', 'post_revive'],
  opens: ['level_up', 'banish_confirm', 'chest', 'evolve_fuse_choice', 'evolution', 'fusion', 'pause', 'revive_prompt', 'controller_lost'],
  pause: ['leave_prompt', 'end_run_confirm', 'restart_confirm', 'settings', 'remap_keys', 'credits'],
  end: [...RIDE_OVER, 'mount_won', 'upgrades', 'refund_confirm'],
};
/** A screen whose moments do not all stand at one time: the beginnings of its moments' names, each with its time. */
const MOMENTS_WHEN = {
  teach_captions: [['teach_ride', 'live'], ['teach_first_boss', 'live'], ['teach_first_hand', 'opens'], ['teach_second_hand', 'opens'], ['teach_first_chest', 'opens']],
  save_notices: [['cannot_save_banner', 'opens'], ['other_tab', 'pause']],
  buy_confirm: OVER_A_RUN.find((o) => o.screen === 'buy_confirm').moments.map((m) => [m, 'end']),
};

/**
 * The parts the composer draws for an element's role with no part named, beside the role's own part (ROLED): the
 * kit's BUILT (ui_kit.mjs: the knob of the Slider and of the Toggle; the stepper's plate and its two arrows,
 * research/round7/compose/compose.py l.1307 to l.1329). The register says such a part is `built_into` a thing;
 * which screens hold the thing is read here on the layouts, by the role.
 */
const BUILT_FOR_ROLE = { slider: ['knob.round'], toggle: ['knob.round'], stepper: ['stepper.plate', 'icon.step_left', 'icon.step_right'] };
/**
 * A CLOSER LOOK AT WHAT OPENS OUT OF PLAY: the screens that open only from another that already stands, so that
 * a picture named by them alone could be made ready while that one stands. The chest's three (the choice, the
 * Evolution, the Fusion) open from an open chest (src/data/ui/screens_run.json: "Chest Evolve or Fuse choice").
 */
const FROM_AN_OPEN_CHEST = ['evolve_fuse_choice', 'evolution', 'fusion'];
/** Why a window is one the widest draw is measured in (ui_kit.base_draws.mjs KINDS). */
const WINDOW_SAID = { [KINDS[0]]: 'one of the four judged windows (config/showcase.json)', [KINDS[1]]: "a capture for the stores, a real run (game-plan/STORES.md section 9)", [KINDS[2]]: "the film's wide window, the computer's doubled (the lead, Dec 5, 2026, 1:53 AM MT)" };
/** How many of the largest free trims the short table shows; the table of every file holds them all. */
const TRIMS_SHOWN = 20;

/** When a moment of a screen stands in a ride; null, never. A moment of MOMENTS_WHEN is matched whole first. */
function whenOf(screen, moment) {
  if (Object.hasOwn(MOMENTS_WHEN, screen)) {
    const rows = MOMENTS_WHEN[screen];
    const hit = rows.find(([m]) => m === moment) ?? (screen === 'teach_captions' ? rows.find(([m]) => moment.startsWith(m)) : undefined);
    return hit ? hit[1] : null;
  }
  for (const when of WHEN) if (SCREENS_WHEN[when].includes(screen)) return when;
  return null;
}

async function table(root = ROOT) {
  const made = build(root);
  if (made.faults.length > 0) throw new Error(`the kit has faults: ${made.faults[0]}`);
  const parts = made.register.parts;
  const ids = new Set(Object.keys(parts));
  /** The plan of the trim, by the file each row ships as (pipeline/art/ui_kit.trim.mjs writes it; KIT 138). */
  const plan = existsSync(join(root, SRC, ASKED)) ? JSON.parse(readFileSync(join(root, SRC, ASKED), 'utf8')).rows : {};
  /** file to { rows, hold, why (built_into, awaited_by) } */
  const of = new Map();
  for (const [name, row] of Object.entries(parts)) {
    // A row's pictures: its own, the shape of its well, and its rim and grown shape (ui_kit.mjs, `picturesOf`).
    for (const file of picturesOf(row)) {
      if (!file) continue;
      const f = of.get(file) ?? { rows: [], hold: row.hold, built: new Set(), awaited: new Set(), from: row.from };
      f.rows.push(name);
      for (const b of row.built_into ?? []) f.built.add(b);
      for (const s of row.awaited_by ?? []) f.awaited.add(s);
      of.set(file, f);
    }
  }
  /** file to when to the screens that name it then */
  const named = new Map();
  /** A layout that stands in a ride (its screen's folder, a slash, its file's name with no ending, as the measure of the draws names it) to when it stands. */
  const whens = new Map();
  /** KIT 116: the same layouts to the moment each is of (its file's name before its shape), as `holdsOf` reads it. */
  const momentOf = new Map();
  for (const d of readdirSync(join(root, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    const screen = d.name;
    for (const f of readdirSync(join(root, LAYOUTS, screen)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json').sort()) {
      const layout = JSON.parse(readFileSync(join(root, LAYOUTS, screen, f), 'utf8'));
      const stem = f.slice(0, -'.json'.length);
      const at = typeof layout.shape === 'string' ? stem.lastIndexOf(`_${layout.shape}`) : -1;
      const when = whenOf(screen, at > 0 ? stem.slice(0, at) : stem);
      if (when === null) continue;
      whens.set(`${screen}/${stem}`, when);
      momentOf.set(`${screen}/${stem}`, at > 0 ? stem.slice(0, at) : stem);
      const walk = (e) => {
        // (KIT 120: the ground of the menu landscape is not read here, by rule: `stoodFor` knows it and this list does
        // not. Over a ride no painting is laid and none is loaded; pipeline/art/ui_kit.mjs `LANDSCAPE_AT`.)
        const stood = e.part === undefined && typeof e.name === 'string' && Object.hasOwn(EVERY_STOOD_FOR, e.name) ? EVERY_STOOD_FOR[e.name] : e.part;
        const byRole = roledOf(e);
        const built = e.part === undefined && typeof e.role === 'string' && Object.hasOwn(BUILT_FOR_ROLE, e.role) ? BUILT_FOR_ROLE[e.role] : [];
        for (const [name, state] of [[stood, e.state], [typeof e.icon === 'string' ? iconName(e.icon, ids) : undefined, undefined], ...(byRole ? byRole.states.map((st) => [byRole.part, st]) : []), ...built.map((b) => [b, undefined])]) {
          if (typeof name !== 'string' || !parts[name]) continue;
          const to = typeof state === 'string' ? parts[name].states?.[state] : undefined;
          const row = to && parts[to] ? parts[to] : parts[name];
          const floor = name === stood && row.kind === 'frame' && row.fixed !== true && e.floor !== false ? parts[typeof e.floor === 'string' ? e.floor : row.floor] : undefined;
          for (const file of [...picturesOf(row), floor?.file]) {
            if (!file) continue;
            const w = named.get(file) ?? {};
            (w[when] ??= new Set()).add(screen);
            named.set(file, w);
          }
        }
        for (const c of e.children ?? []) walk(c);
      };
      for (const e of layout.elements ?? []) walk(e);
    }
  }
  // A picture a screen waits for (the register's `awaited_by`: the layout holds a stand-in still) is named by
  // that screen as it will be, where the screen stands at one time (a screen of MOMENTS_WHEN is not guessed).
  for (const [file, f] of of) {
    for (const screen of f.awaited) {
      const when = Object.hasOwn(MOMENTS_WHEN, screen) ? null : whenOf(screen, '');
      if (when === null) continue;
      const w = named.get(file) ?? {};
      (w[when] ??= new Set()).add(`${screen} (awaited)`);
      named.set(file, w);
    }
  }
  const rows = [];
  for (const [file, bytes] of made.files) {
    if (!/\.(png|webp)$/.test(file)) continue;
    const f = of.get(file);
    if (f && f.hold !== 'run') continue; // `over` and `menus` are not the base
    const [w, h] = sizeOf(bytes, file);
    const w4 = named.get(file) ?? {};
    const first = WHEN.find((x) => w4[x]) ?? 'none';
    rows.push({ file, w, h, loaded: w * h * BYTES_A_PIXEL, first, named: w4, rows: f?.rows ?? [], built: [...(f?.built ?? [])].sort(), awaited: [...(f?.awaited ?? [])].sort(), noRow: !f });
  }
  // The widest draw of each file, and what the file would cost cut to it (a cut is never made larger here).
  const { windows, draws } = await drawsOf(root, made);
  for (const r of rows) {
    const d = draws.get(r.file);
    if (!d) continue;
    const px = (scale) => Math.ceil(r.w * scale - HAIR);
    r.draw = { ...d.all, px: px(d.all.scale), judged: d.judged === null ? null : px(d.judged.scale), shown: d.shown };
    r.over = r.w - r.draw.px;
    r.cut = r.over > 0 ? r.draw.px * Math.ceil(r.h * d.all.scale - HAIR) * BYTES_A_PIXEL : r.loaded;
    // The kept original of the file (the row's `from`), where the file is drawn larger than cut: does it hold
    // the px of the widest draw both ways? An original as high and as wide as that is one the file was made
    // smaller from; one of the file's own size, or cut narrower from, holds no px more.
    const from = of.get(r.file)?.from;
    if (r.over < 0 && typeof from === 'string' && existsSync(join(root, from))) {
      const [ow, oh] = sizeOf(readFileSync(join(root, from)), from);
      // KIT 138 (Dec 10, 2026; the red: tests/world/kit/ui_kit.trim.test.ts). A picture shipped with a short run (the
      // plan of the trim, `short`) is narrower and lower than its original by its RUN alone, which no drawing shows
      // at its painted length: what is drawn of it is its ends. Its original holds the px of the widest draw only
      // where each of its four ends is as many times longer there than in the made file as the file is drawn over
      // its cut (the plan's own cut lines: the first and the last stretch, across and down). card.frame.default,
      // its ends the original's px for px, read YES here before.
      const planned = plan[r.file];
      const ends = (lines) => [[lines[0], lines[1]], [lines[lines.length - 2], lines[lines.length - 1]]].map(([a, b]) => (b[0] - a[0]) / (b[1] - a[1]));
      const holds = planned?.short !== undefined
        ? Math.min(...ends(planned.x), ...ends(planned.y)) >= d.all.scale - HAIR
        : ow >= r.draw.px && oh >= Math.ceil(r.h * d.all.scale - HAIR);
      r.original = { from, w: ow, h: oh, holds };
    }
    r.judgedScale = d.judged?.scale ?? null;
    r.judgedWindow = d.judged?.window ?? null;
  }
  rows.sort((a, b) => (WHEN.concat('none').indexOf(a.first) - WHEN.concat('none').indexOf(b.first)) || (b.loaded - a.loaded) || (a.file < b.file ? -1 : 1));
  // KIT 107, WHAT IS LET GO AND WHAT THE COMPOSER DRAWS OF IT (the lead's ruling of Dec 7, 2026, 1:33 PM MT, (c): "which
  // check goes red if a ride draws a part that the ride does not hold"). Every picture of the pack that is not of a run,
  // against every carried layout the game's own composer draws it on (`drawsOf`, `layouts`): one of the menus is drawn on
  // no layout that stands in a ride at any time; one of the word `over` on none that stands while the ride goes or opens
  // out of play, and behind an open Pause only on a screen that asks the pictures of that word back (ui_kit.mjs
  // `asksOver`). A fault here stops the table and its --check. NOT SEEN: what no carried layout holds, a picture a
  // painter lays by code at a ride's own moment from the game's state.
  const [, OVER, MENUS] = HOLDS;
  const undrawn = [];
  const willStand = [];
  const faults = [];
  let letGo = 0;
  for (const [file, f] of [...of].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (f.hold !== MENUS && f.hold !== OVER) continue;
    letGo += 1;
    const inARide = Object.entries(draws.get(file)?.layouts ?? {}).filter(([layout]) => {
      const when = whens.get(layout);
      if (when === undefined) return false;
      return f.hold === MENUS || when === 'live' || when === 'opens' || (when === 'pause' && !asksOver(layout.slice(0, layout.indexOf('/'))));
    });
    // What the page draws there today (HOW[0], composed) is a fault. Where the page draws no picture yet and the measure lays
    // the picture in the box it will stand in (a stand-in's, a role's), nothing is drawn today: said in the table, no fault.
    // KIT 116: the composer here draws a carried file AS IT LIES, with no binder. Where the kit's list LAID_AS names a row of
    // this file on the layout's own screen and moment and the register holds the other row, the game's binder gives every such
    // element the other row's name before its composer sees it (tests/world/kit/ui_kit.lock.test.ts runs that binder on every
    // file of the moment): what this measure draws there is not what a ride draws, and it is no fault. Said in the table.
    const swapOf = (layout) => LAID_AS.find((l) => f.rows.includes(l.part) && made.register.parts[l.as] !== undefined && layout.slice(0, layout.indexOf('/')) === l.screen && momentOf.get(layout) === l.moment);
    const swapped = inARide.filter(([layout, how]) => how === HOW[0] && swapOf(layout) !== undefined).map(([layout]) => layout).sort();
    const hits = inARide.filter(([layout, how]) => how === HOW[0] && swapOf(layout) === undefined).map(([layout]) => layout).sort();
    const later = inARide.filter(([, how]) => how !== HOW[0]).map(([layout]) => layout).sort();
    if (later.length > 0) willStand.push({ file, hold: f.hold, layouts: later });
    if (hits.length > 0) faults.push(`${file} is held \`${f.hold}\` and the composer draws it on ${hits.length} carried layout${hits.length === 1 ? '' : 's'} of a ride that does not hold it (${hits.slice(0, 3).join(', ')}${hits.length > 3 ? ', ...' : ''})`);
    // The pictures of this rev's ruling: of the menus, and a ride's screen names them in its files or waits for them.
    const w4 = named.get(file) ?? {};
    // (A screen that waits and stands in a ride while it goes, opens out of play or stands behind Pause, whole. A screen of
    // MOMENTS_WHEN counts where every time it names is of live play or opens out of it, the lesson's captions; one that has
    // moments behind Pause or at the ride's end has moments outside a ride too, the save notices at the launch, and is not guessed.)
    const going = WHEN.filter((when) => when !== 'end');
    const waits = [...f.awaited].filter((s) => (Object.hasOwn(MOMENTS_WHEN, s) ? MOMENTS_WHEN[s].every(([, when]) => when === 'live' || when === 'opens') : going.some((when) => SCREENS_WHEN[when].includes(s)))).sort();
    const names = [...new Set(WHEN.flatMap((when) => [...(w4[when] ?? [])]).filter((s) => !s.endsWith(' (awaited)')))].sort();
    if (f.hold === MENUS && (waits.length > 0 || names.length > 0)) {
      const bytes = made.files.get(file);
      const [w, h] = sizeOf(bytes, file);
      undrawn.push({ file, w, h, loaded: w * h * BYTES_A_PIXEL, fetched: bytes.length, rows: f.rows, names, waits, listed: f.rows.filter((name) => Object.hasOwn(NOT_DRAWN_YET, name)), swapped: swapped.length === 0 ? null : { as: swapOf(swapped[0]).as, layouts: swapped.length }, drawnOn: Object.keys(draws.get(file)?.layouts ?? {}).length });
    }
  }
  if (faults.length > 0) throw new Error(`a ride draws a picture it has let go: ${faults.join('; ')}`);
  return { rows, windows, undrawn, letGo, willStand };
}

const n = (x) => x.toLocaleString('en-US');
/** The bytes a file would load cut at a scale of its own size. */
const at = (r, scale) => Math.ceil(r.w * scale - HAIR) * Math.ceil(r.h * scale - HAIR) * BYTES_A_PIXEL;
const mb = (x) => (x / MB).toFixed(1);

function text(rows, windows, undrawn, letGo, willStand) {
  const sum = (list) => list.reduce((s, r) => s + r.loaded, 0);
  const L = [];
  L.push("# The kit's pictures a ride holds from its first step");
  L.push('');
  L.push('Made by `node pipeline/art/ui_kit.base_table.mjs` from the kit as built and the carried layouts; never edited by hand. MEASURED on the files; the times a screen stands in a ride are PICKS of the script (its `WHEN`, with their places). A picture costs its width times its height times 4 bytes while it is loaded; MB is 1,000,000 bytes, as in the picture ledger.');
  L.push('');
  L.push(`THE BASE OF THE KIT: ${rows.length} files, ${n(sum(rows))} B (${mb(sum(rows))} MB): every picture of the pack whose hold is \`run\`, and the pictures with no hold.`);
  L.push('');
  L.push('| When it is first needed in a ride | Files | Bytes loaded | MB |');
  L.push('|---|---:|---:|---:|');
  for (const when of [...WHEN, 'none']) { const list = rows.filter((r) => r.first === when); L.push(`| ${WHEN_SAID[when]} | ${list.length} | ${n(sum(list))} | ${mb(sum(list))} |`); }
  L.push('');
  const opens = rows.filter((r) => r.first === 'opens');
  const only = (list) => opens.filter((r) => [...r.named.opens].every((s) => list.includes(s.replace(' (awaited)', ''))));
  const chest = only(FROM_AN_OPEN_CHEST);
  L.push(`OF WHAT OPENS OUT OF PLAY, named by the chest's three alone (${FROM_AN_OPEN_CHEST.join(', ')}), which open only from a chest that already stands: ${chest.length} files, ${n(sum(chest))} B (${mb(sum(chest))} MB).`);
  L.push('');
  L.push('## What a ride\'s screen names or waits for and the ride lets go');
  L.push('');
  L.push(`KIT 107 (the lead's ruling of Dec 7, 2026, 1:33 PM MT: "A: YES, by the hold menus, your pick: rows and files stay"). ${undrawn.length} files, ${n(undrawn.reduce((s, r) => s + r.loaded, 0))} B loaded, ${n(undrawn.reduce((s, r) => s + r.fetched, 0))} B as fetched: held for the menus, so let go at a land's load, though a carried layout of a ride names the row or a ride's screen waits for it. Why none is drawn, each by its own proof: \`pipeline/art/ui_kit.mjs\` (\`NOT_DRAWN_YET\`, each row with its proof; \`${TALL_TABLE}\`, the composer's table of tall kinds; \`LAID_AS\`, a part a screen's binder lays under another row's name, with \`tests/world/kit/ui_kit.lock.test.ts\`) and \`tests/world/kit/ui_kit.let_go.test.ts\`.`);
  L.push('');
  L.push(`MEASURED here by the game's own composer on every carried layout in every window of its family (the windows below): of the ${letGo} pictures of the pack that are not of a run, none is drawn on a carried layout that stands in a ride which has let it go, but where the table below says the screen's binder lays it under another row's name; this script and its --check stop where one is. NOT SEEN by this measure: a picture a painter lays by code at a ride's own moment from the game's state, which no carried layout holds (so banner.danger.tall, which the composer lays for a boss's name of two lines and no carried sample asks for, is of a run by its row, not by this table).`);
  L.push('');
  L.push('| File | px | Bytes loaded | Bytes as fetched | Rows | Named by the carried layouts of | Waited for by | Why it is not drawn | Carried layouts the composer draws it on |');
  L.push('|---|---|---:|---:|---|---|---|---|---:|');
  for (const r of undrawn) L.push(`| \`${r.file}\` | ${r.w} x ${r.h} | ${n(r.loaded)} | ${n(r.fetched)} | ${r.rows.join(', ')} | ${r.names.join(', ')} | ${r.waits.join(', ')} | ${r.listed.length > 0 ? 'no code of the game draws it yet (`NOT_DRAWN_YET`)' : r.swapped !== null ? `the screen's binder lays it under the name \`${r.swapped.as}\` on the ${r.swapped.layouts} carried layouts of a ride that name it (\`LAID_AS\`): this measure composes a file as it lies, with no binder, so it draws the picture there and a ride does not` : r.names.length > 0 ? `the composer lays it as its tall kind on those screens (\`${TALL_TABLE}\`)` : 'UNKNOWN'} | ${r.drawnOn} |`);
  L.push('');
  L.push(`WHERE THE PAGE DRAWS NO PICTURE YET (a stand-in by code in a carried layout of a ride, in whose box the measure lays the picture that will stand there): ${willStand.length === 0 ? 'no picture the ride has let go.' : `${willStand.length} picture${willStand.length === 1 ? '' : 's'} the ride has let go. Nothing of this is drawn today, so it is no fault of this table; the one who binds the picture there says so to the kit first, and its hold is worked out anew.`}`);
  L.push('');
  if (willStand.length > 0) {
    L.push('| File | Hold | Carried layouts of a ride whose stand-in it will take the place of |');
    L.push('|---|---|---|');
    for (const r of willStand) L.push(`| \`${r.file}\` | ${r.hold} | ${r.layouts.length}: ${r.layouts.slice(0, 4).join(', ')}${r.layouts.length > 4 ? ', ...' : ''} |`);
    L.push('');
  }
  L.push('## The widest draw');
  L.push('');
  L.push(`MEASURED by the game's own composer and its own rule of laying a picture (\`pipeline/art/ui_kit.base_draws.mjs\`), on every carried layout in every window of its family:`);
  L.push('');
  L.push('| Window | Why | Family | px a unit of the layout |');
  L.push('|---|---|---|---:|');
  for (const w of windows) L.push(`| ${w.name} | ${WINDOW_SAID[w.kind]} | ${w.family} | ${Number(w.pxPerUnit.toFixed(4))} |`);
  L.push('');
  L.push('The widest draw of a file is its own width times the largest scale it is drawn at (px of the screen for one px of the file). A whole picture: its drawn size over its own. A frame or a plate, whose middle is stretched by design: the scale of its corners and caps. A floor, laid at its own scale and cropped: that scale, and how much of the file is ever shown. `stand-in`: the page draws a stand-in still, and the picture is laid in the stand-in\'s box. `role`: the page draws no picture for the role yet, and the picture is laid by the record\'s rule. The px a file has over its widest draw is its width less that: under 0, the file is drawn larger than it is cut.');
  L.push('');
  const drawn = rows.filter((r) => r.draw);
  const wider = drawn.filter((r) => r.over > 0);
  const tighter = drawn.filter((r) => r.over < 0);
  L.push(`CUT WIDER THAN ANY USE: ${wider.length} files, ${n(sum(wider))} B loaded (${mb(sum(wider))} MB). REASONED from the measure, nothing cut: each at its widest draw would load ${n(wider.reduce((s, r) => s + r.cut, 0))} B, ${n(sum(wider) - wider.reduce((s, r) => s + r.cut, 0))} B less (${mb(sum(wider) - wider.reduce((s, r) => s + r.cut, 0))} MB). Beside them, cut wider than any use in the four judged windows and drawn at their own size or larger in a window of the stores or of the film: ${drawn.filter((r) => r.over <= 0 && r.draw.judged !== null && r.draw.judged < r.w).length} files.`);
  L.push('');
  L.push(`DRAWN LARGER THAN CUT in some window: ${tighter.length} files; in a judged window: ${drawn.filter((r) => r.draw.judged !== null && r.draw.judged > r.w).length}. AT ITS OWN SIZE: ${drawn.filter((r) => r.over === 0).length}. NOT DRAWN by the page: ${rows.length - drawn.length}.`);
  L.push('');
  L.push('The largest free trims, by the bytes a cut to the widest draw would give back:');
  L.push('');
  L.push('| File | px | Widest draw | px over | Bytes loaded | At its widest draw | Given back |');
  L.push('|---|---|---:|---:|---:|---:|---:|');
  for (const r of [...wider].sort((a, b) => (b.loaded - b.cut) - (a.loaded - a.cut) || (a.file < b.file ? -1 : 1)).slice(0, TRIMS_SHOWN)) L.push(`| \`${r.file}\` | ${r.w} x ${r.h} | ${r.draw.px} | ${r.over} | ${n(r.loaded)} | ${n(r.cut)} | ${n(r.loaded - r.cut)} |`);
  L.push('');
  L.push('## Drawn larger than cut');
  L.push('');
  L.push(`The ${tighter.length} files by the share each is drawn over its cut, the largest first (the lead's ask of Dec 5, 2026, 2:12 AM MT). MEASURED. The kept original is the file the kit's picture is made from (the register's \`from\`): it holds the px of the widest draw where it is as wide and as high as that draw; an original of the file's own size, or one the file is cut narrower from, holds no px more; of a picture shipped with a short run (the plan of the trim) the ends alone are drawn, and its original holds the px only where each end is that many times longer there than in the file. REASONED, nothing made: every one cut at its widest draw would load ${n(tighter.reduce((s, r) => s + at(r, r.draw.scale), 0) - sum(tighter))} B more than now; each of the ${tighter.filter((r) => r.judgedScale > 1 + HAIR).length} that a judged window draws larger, cut at its widest draw in a judged window, ${n(tighter.filter((r) => r.judgedScale > 1 + HAIR).reduce((s, r) => s + at(r, r.judgedScale) - r.loaded, 0))} B more.`);
  L.push('');
  L.push('| File | px | Drawn at, times its cut (window; layout) | In a judged window, times its cut (window) | The kept original | Its px | Holds the px of the widest draw |');
  L.push('|---|---|---|---|---|---|---|');
  for (const r of [...tighter].sort((a, b) => b.draw.scale - a.draw.scale || (a.file < b.file ? -1 : 1))) L.push(`| \`${r.file}\` | ${r.w} x ${r.h} | ${r.draw.scale.toFixed(2)} (${r.draw.window}; ${r.draw.layout}${r.draw.how === HOW[0] ? '' : `; ${r.draw.how}`}) | ${r.judgedScale === null ? '' : `${r.judgedScale.toFixed(2)} (${r.judgedWindow})`} | ${r.original ? `\`${r.original.from.slice(SRC.length + 1)}\`` : 'UNKNOWN'} | ${r.original ? `${r.original.w} x ${r.original.h}` : ''} | ${r.original ? (r.original.holds ? 'YES' : 'no') : 'UNKNOWN'} |`);
  L.push('');
  L.push('## Every file');
  L.push('');
  L.push('| File | px | Bytes loaded | Widest draw, px wide (scale; window; layout) | In the four judged windows alone | px the file has over its widest draw | Live | Opens out of play | From an open Pause | The ride\'s end | Why held, where no moment of a ride names it |');
  L.push('|---|---|---:|---|---:|---:|---|---|---|---|---|');
  for (const r of rows) {
    const cell = (when) => [...(r.named[when] ?? [])].sort().join(', ');
    const why = r.first !== 'none' ? '' : r.noRow ? 'no row of the register and no hold: an export of the app\'s icon, which the page does not draw' : [r.built.length ? `built into ${r.built.join(', ')}` : '', r.awaited.length ? `awaited by ${r.awaited.join(', ')}` : ''].filter(Boolean).join('; ') || 'UNKNOWN';
    const widest = !r.draw ? 'not drawn by the page' : `${r.draw.px} (${r.draw.scale.toFixed(3)}; ${r.draw.window}; ${r.draw.layout}${r.draw.how === HOW[0] ? '' : `; ${r.draw.how}`}${r.draw.shown ? `; shown of the file at most ${Math.ceil(r.draw.shown[0] - HAIR)} x ${Math.ceil(r.draw.shown[1] - HAIR)} px` : ''})`;
    L.push(`| \`${r.file}\` | ${r.w} x ${r.h} | ${n(r.loaded)} | ${widest} | ${r.draw?.judged ?? ''} | ${r.draw ? r.over : ''} | ${cell('live')} | ${cell('opens')} | ${cell('pause')} | ${cell('end')} | ${why} |`);
  }
  L.push('');
  return L.join('\n');
}

const check = process.argv.includes('--check');
const { rows, windows, undrawn, letGo, willStand } = await table();
const out = text(rows, windows, undrawn, letGo, willStand);
const path = join(ROOT, SRC, OUT_FILE);
if (check) {
  if (!existsSync(path) || readFileSync(path, 'utf8') !== out) { console.log(`base table: ${SRC}/${OUT_FILE} is not what the kit gives now`); process.exit(1); }
} else writeFileSync(path, out);
console.log(`base table: ${rows.length} files, ${rows.reduce((s, r) => s + r.loaded, 0)} bytes loaded${check ? ', whole' : ''}`);
