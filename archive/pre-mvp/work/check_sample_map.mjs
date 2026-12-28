// work/check_sample_map.mjs: the measures behind work/SAMPLE-MAP.md (the look-sample mapper, Dec 3, 2026).
// It reads and plays; it writes nothing but its report to stdout.
//   node work/check_sample_map.mjs            every measure
//   node work/check_sample_map.mjs --no-play  the files and the data only (no replay is played)
// 1. What main holds of the art path (folders, scripts, the register).
// 2. The bodies of LA1.1 as src/data/ names them.
// 3. What the three committed replays of LA1.1 put on the field: bodies by data id and form, hazards by
//    attack and shape, the things on the ground, the weapons carried, the cards offered, the statuses laid,
//    the events sent. A replay is one rider's run; a thing no replay met is said so, not said absent.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const J = (p) => JSON.parse(readFileSync(p, 'utf8'));
const head = execSync('git rev-parse HEAD').toString().trim();
const tree = (p) => execSync(`git ls-tree -r --name-only HEAD -- ${p}`).toString().split('\n').filter(Boolean);
console.log(`MEASURED on ${head}, ${execSync("TZ=America/Boise date '+%b %-d, %Y, %-I:%M %p MT'").toString().trim()}`);

console.log('\n== 1. What main holds of the art path (files tracked at HEAD) ==');
for (const p of ['parts', 'src/world', 'assets-src', 'public', 'ASSETS.md', 'kit/REQUESTS.md', 'kit/FAULTS.md', 'kit/CLOCK.json',
  'references/working', 'references/items', 'audio', 'pipeline', 'src/core', 'src/scenes/level', 'src/scenes/test', 'replays', 'tests/scenes', 'references/approved', 'references/kit/parts']) {
  console.log(`${p}: ${tree(p).length} files`);
}
const scripts = J('package.json').scripts;
const named = ['build', 'caps', 'budget', 'clock', 'look', 'status', 'still', 'crops', 'compare', 'sheet', 'seq', 'measure', 'pack', 'gate', 'determinism', 'keep', 'review', 'hostcheck', 'data', 'bots', 'replay', 'probe', 'packs'];
console.log('npm scripts the kit names (kit/05-ARCHITECTURE.md, The helper commands), on main: ' + named.filter((n) => scripts[n]).join(' '));
console.log('npm scripts the kit names, NOT on main: ' + named.filter((n) => !scripts[n]).join(' '));
console.log('pipeline/: ' + readdirSync('pipeline').join(' '));
const cfg = J('config/showcase.json');
console.log('config units.sample: ' + JSON.stringify(cfg.units?.sample ?? cfg.units?.find?.((u) => u.id === 'sample') ?? null).slice(0, 900));
console.log('config quality: ' + JSON.stringify(cfg.quality));
console.log('config windows: ' + JSON.stringify(cfg.windows).slice(0, 600));
console.log('kit/CLOCK.json: ' + JSON.stringify(J('kit/CLOCK.json')).slice(0, 700));

console.log('\n== 2. The bodies of LA1.1 as src/data names them ==');
const fr = J('src/data/first-run.json');
const le = fr.levelEnemies;
console.log(`levelEnemies: land ${le.land.code} level ${le.level}`);
for (const b of le.bodies) console.log(`  ${b.name} | ${b.fields.Behaviour.raw} | size ${b.fields.Size.raw} | first met ${b.fields['First met'].raw} | picture ${b.lines.Look.note ?? ''}`);
const lb = fr.levelBosses;
console.log(`levelBosses.order: elites at ${lb.order.Elites.raw}; first boss "${lb.order['First boss'].raw}"; last boss "${lb.order['Last boss'].raw}"; length ${lb.order.Length.raw}`);
for (const f of lb.fights) console.log(`  fight at ${f.at_s} s: ${f.body} (${f.whoInFull ?? f.who}), slot ${f.slot}`);
const land = J('src/data/levels.json').lands[0];
for (const b of land.bosses) if (['Siege-Breaker Ogre'].includes(b.Name.raw)) console.log(`  ${b.Name.raw}: role ${b.Role.raw}, picture ${b.Picture.raw}, look "${b.Look.raw}"`);

if (!process.argv.includes('--no-play')) {
  console.log('\n== 3. What the committed replays of LA1.1 put on the field ==');
  const { openRules, readReplay, committedReplays } = await import('../tools/lib/replay-run.mjs');
  const rules = await openRules();
  const { sim, data } = rules;
  const all = { bodies: new Map(), hazards: new Map(), ground: new Map(), weapons: new Map(), offered: new Map(), picked: new Map(), status: new Map(), events: new Map(), relics: new Map(), other: new Map() };
  const bump = (m, k, n = 1) => m.set(k, (m.get(k) ?? 0) + n);
  for (const name of committedReplays()) {
    const file = readReplay(name).replay;
    if (file.start?.level !== 'LA1.1') { console.log(`${name}: level ${file.start?.level}, not counted`); continue; }
    const inputs = new Map();
    for (const input of file.inputs) { const { tick, ...body } = input; if (!inputs.has(tick)) inputs.set(tick, []); inputs.get(tick).push(body); }
    const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
    const seen = { enemy: new Set(), hazard: new Set(), gem: new Set(), coin: new Set(), pickup: new Set(), chest: new Set(), prop: new Set() };
    let mostAlive = 0; let mostAliveTick = 0;
    for (let i = 0; i < file.steps; i++) {
      const rep = run.step(inputs.get(i) ?? []);
      const s = run.state;
      for (const ev of rep.events) {
        bump(all.events, ev.type);
        if (ev.type === 'handOpened') for (const c of ev.cards) bump(all.offered, `${c.kind ?? ''}:${c.item ?? c.id ?? JSON.stringify(c).slice(0, 60)}`);
        if (ev.type === 'handPicked') bump(all.picked, `${ev.card.kind ?? ''}:${ev.card.item ?? ev.card.id ?? ''}`);
        if (ev.type === 'eventStarted') bump(all.other, `event:${ev.kind}`);
        if (ev.type === 'pickupCollected') bump(all.other, `collected:${ev.kind}`);
        if (ev.type === 'chestDropped') bump(all.other, `chestDropped:${ev.source}`);
        if (ev.type === 'bossWarning') bump(all.other, `bossWarning:${ev.card}`);
        if (ev.type === 'evolved') bump(all.other, `evolved:${ev.into}`);
        if (ev.type === 'mutationStage') bump(all.other, `mutation:${ev.element}:${ev.stage}`);
        if (ev.type === 'enemyHit') bump(all.other, `hitBy:${ev.weapon}`);
      }
      if (s.enemies.length > mostAlive) { mostAlive = s.enemies.length; mostAliveTick = s.clock.tick; }
      for (const e of s.enemies) {
        if (!seen.enemy.has(e.id)) { seen.enemy.add(e.id); bump(all.bodies, `${e.body} | role ${e.role} | form ${e.form} | hp ${e.hpClass} | radius ${e.radius} | owner ${e.owner}`); }
        for (const k of Object.keys(e.status ?? {})) bump(all.status, `enemy.status.${k}`);
        if (e.slowMult !== 1) bump(all.status, 'enemy.slowMult<1 (ticks)');
        if (e.stunUntil > s.clock.tick) bump(all.status, 'enemy.stunned (ticks)');
      }
      for (const h of s.hazards) if (!seen.hazard.has(h.id)) { seen.hazard.add(h.id); bump(all.hazards, `${h.owner} | ${h.attack} | class ${h.class} | ${h.shape.kind}`); }
      for (const g of s.field.gems) if (!seen.gem.has(g.id)) { seen.gem.add(g.id); bump(all.ground, `gem tier ${g.tier}`); }
      for (const c of s.field.coins) if (!seen.coin.has(c.id)) { seen.coin.add(c.id); bump(all.ground, 'coin'); }
      for (const p of s.field.pickups) if (!seen.pickup.has(p.id)) { seen.pickup.add(p.id); bump(all.ground, `pickup ${p.kind}`); }
      for (const c of s.field.chests) if (!seen.chest.has(c.id)) { seen.chest.add(c.id); bump(all.ground, `chest ${c.source}`); }
      for (const p of s.field.props) if (!seen.prop.has(p.id)) { seen.prop.add(p.id); bump(all.ground, `prop ${p.kind}`); }
      if (i % 600 === 0 || i === file.steps - 1) {
        for (const w of s.build.weapons) all.weapons.set(`${w.item} (${w.form})`, Math.max(all.weapons.get(`${w.item} (${w.form})`) ?? 0, w.rank));
        for (const r of s.build.relics ?? []) bump(all.relics, typeof r === 'string' ? r : (r.item ?? JSON.stringify(r)));
      }
    }
    const s = run.state;
    console.log(`${name}: rider start ${JSON.stringify(file.start.loadout)}, ${file.steps} steps, end ${JSON.stringify(s.run.end).slice(0, 160)}; most bodies alive at once ${mostAlive} (tick ${mostAliveTick}); mutation ${JSON.stringify(s.build.mutation).slice(0, 200)}`);
  }
  const show = (title, m) => { console.log(`-- ${title}`); for (const [k, v] of [...m.entries()].sort()) console.log(`  ${k}: ${v}`); };
  show('bodies spawned, by data id and form (count over the replays)', all.bodies);
  show('hazards laid (owner | attack | class | shape)', all.hazards);
  show('things on the ground', all.ground);
  show('weapons carried (highest rank seen)', all.weapons);
  show('relics carried (samples)', all.relics);
  show('cards offered in a Level up hand', all.offered);
  show('cards picked', all.picked);
  show('statuses on bodies (count of body-ticks)', all.status);
  show('other', all.other);
  show('events sent', all.events);
  await rules.close();
}
