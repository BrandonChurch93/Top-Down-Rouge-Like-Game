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
// Reads no clock and no random number.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { LAYOUTS, OVER_A_RUN, RIDE_OVER, ROOT, SRC, STOOD_FOR, build, iconName, roledOf, sizeOf } from './ui_kit.mjs';

const OUT_FILE = 'BASE-TABLE.md';
const BYTES_A_PIXEL = 4;
const MB = 1_000_000; // the ledger's MB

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

function table(root = ROOT) {
  const made = build(root);
  if (made.faults.length > 0) throw new Error(`the kit has faults: ${made.faults[0]}`);
  const parts = made.register.parts;
  const ids = new Set(Object.keys(parts));
  /** file to { rows, hold, why (built_into, awaited_by) } */
  const of = new Map();
  for (const [name, row] of Object.entries(parts)) {
    for (const file of [row.file, row.well_mask]) {
      if (!file) continue;
      const f = of.get(file) ?? { rows: [], hold: row.hold, built: new Set(), awaited: new Set() };
      f.rows.push(name);
      for (const b of row.built_into ?? []) f.built.add(b);
      for (const s of row.awaited_by ?? []) f.awaited.add(s);
      of.set(file, f);
    }
  }
  /** file to when to the screens that name it then */
  const named = new Map();
  for (const d of readdirSync(join(root, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    const screen = d.name;
    for (const f of readdirSync(join(root, LAYOUTS, screen)).filter((n) => n.endsWith('.json') && n !== 'MANIFEST.json').sort()) {
      const layout = JSON.parse(readFileSync(join(root, LAYOUTS, screen, f), 'utf8'));
      const stem = f.slice(0, -'.json'.length);
      const at = typeof layout.shape === 'string' ? stem.lastIndexOf(`_${layout.shape}`) : -1;
      const when = whenOf(screen, at > 0 ? stem.slice(0, at) : stem);
      if (when === null) continue;
      const walk = (e) => {
        const stood = e.part === undefined && typeof e.name === 'string' && Object.hasOwn(STOOD_FOR, e.name) ? STOOD_FOR[e.name] : e.part;
        const byRole = roledOf(e);
        const built = e.part === undefined && typeof e.role === 'string' && Object.hasOwn(BUILT_FOR_ROLE, e.role) ? BUILT_FOR_ROLE[e.role] : [];
        for (const [name, state] of [[stood, e.state], [typeof e.icon === 'string' ? iconName(e.icon, ids) : undefined, undefined], ...(byRole ? byRole.states.map((st) => [byRole.part, st]) : []), ...built.map((b) => [b, undefined])]) {
          if (typeof name !== 'string' || !parts[name]) continue;
          const to = typeof state === 'string' ? parts[name].states?.[state] : undefined;
          const row = to && parts[to] ? parts[to] : parts[name];
          const floor = name === stood && row.kind === 'frame' && row.fixed !== true && e.floor !== false ? parts[typeof e.floor === 'string' ? e.floor : row.floor] : undefined;
          for (const file of [row.file, row.well_mask, floor?.file]) {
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
  rows.sort((a, b) => (WHEN.concat('none').indexOf(a.first) - WHEN.concat('none').indexOf(b.first)) || (b.loaded - a.loaded) || (a.file < b.file ? -1 : 1));
  return rows;
}

const n = (x) => x.toLocaleString('en-US');
const mb = (x) => (x / MB).toFixed(1);

function text(rows) {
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
  L.push('## Every file');
  L.push('');
  L.push('| File | px | Bytes loaded | Live | Opens out of play | From an open Pause | The ride\'s end | Why held, where no moment of a ride names it |');
  L.push('|---|---|---:|---|---|---|---|---|');
  for (const r of rows) {
    const cell = (when) => [...(r.named[when] ?? [])].sort().join(', ');
    const why = r.first !== 'none' ? '' : r.noRow ? 'no row of the register and no hold: an export of the app\'s icon, which the page does not draw' : [r.built.length ? `built into ${r.built.join(', ')}` : '', r.awaited.length ? `awaited by ${r.awaited.join(', ')}` : ''].filter(Boolean).join('; ') || 'UNKNOWN';
    L.push(`| \`${r.file}\` | ${r.w} x ${r.h} | ${n(r.loaded)} | ${cell('live')} | ${cell('opens')} | ${cell('pause')} | ${cell('end')} | ${why} |`);
  }
  L.push('');
  return L.join('\n');
}

const check = process.argv.includes('--check');
const rows = table();
const out = text(rows);
const path = join(ROOT, SRC, OUT_FILE);
if (check) {
  if (!existsSync(path) || readFileSync(path, 'utf8') !== out) { console.log(`base table: ${SRC}/${OUT_FILE} is not what the kit gives now`); process.exit(1); }
} else writeFileSync(path, out);
console.log(`base table: ${rows.length} files, ${rows.reduce((s, r) => s + r.loaded, 0)} bytes loaded${check ? ', whole' : ''}`);
