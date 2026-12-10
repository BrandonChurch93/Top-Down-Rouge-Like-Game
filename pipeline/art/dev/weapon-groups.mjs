// What the weapon groups of the shared pack would give if the game held only those a ride needs (the lead's
// word of Dec 10, 2026, 2:04 AM MT, for the prober's list of the peak's largest lines). Read: the pack on disk
// (public/assets/common/pack.json: each group's bytes loaded and the weapons that draw it, from the effects
// painter's src/world/effects/held-by.json), the cards' pool (src/sim/cards/pool.ts: the weapons, those always
// open, the loans by level, a fusion's parents) and the rules' `slot_counts`. Nothing is written.
//   (A) by the pool fixed at Ride (no load in mid-run): the groups of every weapon the pool can give and of
//       every fusion whose two parents it holds; for nothing unlocked, for each loan, for all unlocked.
//   (B) from a weapon's taking: the heaviest build the slots allow (a fusion takes one slot and closes its two
//       parents), with the parents' groups let go and with them kept.
// A builder's probe: its figures are STATED until a test holds them.
//
//   node pipeline/art/dev/weapon-groups.mjs
import { readFileSync } from 'node:fs';
import { at } from '../../../tools/lib.mjs';
import { openRules } from '../../../tools/lib/replay-run.mjs';

const rules = await openRules();
const pool = await rules.load('src/sim/cards/pool.ts');
const setMod = await rules.load('src/data/settings.ts');
const [S] = setMod.settingNumbers('slot_counts');
const pack = JSON.parse(readFileSync(at('public/assets/common/pack.json'), 'utf8'));
const G = Object.entries(pack.groups).map(([name, g]) => ({ name, bytes: g.memoryBytes, weapons: g.weapons ?? [] }));
const total = G.reduce((n, g) => n + g.bytes, 0);
// every fusion of the data, with or without a group: one that draws no group still frees a slot
const { fusions: all } = await rules.load('src/data/index.ts');
const fusions = Object.entries(all).map(([id, f]) => ({ id, parents: f.parents }));
const bytesOf = (items) => { const s = new Set(items); return G.filter((g) => g.weapons.some((w) => s.has(w))).reduce((n, g) => n + g.bytes, 0); };
const reach = (open) => { const o = new Set(open); return [...o, ...fusions.filter((f) => f.parents.every((p) => o.has(p))).map((f) => f.id)]; };
console.log('pack memoryBytes', pack.memoryBytes, 'groups', G.length, 'groups bytes', total, 'base', pack.memoryBytes - total, 'slots', S, 'fusions', fusions.length);
// (A) by the pool at Ride
const fresh = pool.ALWAYS_OPEN;
console.log('A pool, nothing unlocked, no loan: held', bytesOf(reach(fresh)), 'saved', total - bytesOf(reach(fresh)));
for (const { level, weapon } of pool.REVEAL_SCHEDULE) { const b = bytesOf(reach([...fresh, weapon])); console.log('A pool, nothing unlocked, loan at', level, weapon, 'held', b, 'saved', total - b); }
console.log('A pool, all unlocked: held', bytesOf(reach(pool.WEAPON_IDS)), 'saved', total - bytesOf(reach(pool.WEAPON_IDS)));
// (B) by the taking: carried now (groups let go when a weapon leaves) and ever carried (never let go)
const bases = pool.WEAPON_IDS; let now = { b: -1 }, ever = { b: -1 };
const nf = fusions.length;
for (let m = 0; m < (1 << nf); m++) {
  const F = fusions.filter((_, i) => m >> i & 1); const par = F.flatMap((f) => f.parents);
  if (new Set(par).size !== par.length) continue;
  // carried now: F plus bases not parents, |F| + k <= S
  const free = bases.filter((b) => !par.includes(b)); const k = S - F.length; if (k < 0) continue;
  const pick = (n, from, acc, cb) => { if (n === 0 || from >= free.length) { cb(acc); return; } for (let i = from; i < free.length; i++) pick(n - 1, i + 1, [...acc, free[i]], cb); };
  pick(Math.min(k, free.length), 0, [], (extra) => {
    const b1 = bytesOf([...F.map((f) => f.id), ...extra]); if (b1 > now.b) now = { b: b1, items: [...F.map((f) => f.id), ...extra] };
    const b2 = bytesOf([...F.map((f) => f.id), ...par, ...extra]); if (b2 > ever.b) ever = { b: b2, items: [...F.map((f) => f.id), ...par, ...extra] };
  });
}
console.log('B carried now, the heaviest build: held', now.b, 'saved', total - now.b, now.items.join(' '));
console.log('B ever carried, the heaviest run: held', ever.b, 'saved', total - ever.b, ever.items.join(' '));
await rules.close?.(); process.exit(0);
