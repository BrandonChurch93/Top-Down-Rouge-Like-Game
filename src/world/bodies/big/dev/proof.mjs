// The level proof of the three big bodies of LA1.1, whole, by one command:
//   node src/world/bodies/big/dev/proof.mjs
// plays the committed replay replays/la1-1-none-seed-0.json on the dev page with the packs the tree holds
// (public/assets/), and for the Giant Boar Raider, the Siege-Breaker Ogre and the Ironclad Captain writes into each
// part's proof/ (assets-src/<part>/proof/): a still at the wide window (the window the replay is a ride of; what
// the iPad and the two phones show is the capture agent's rides' to show, the lead's ruling of Dec 3, 2026,
// 5:21 PM MT), beside the
// body's approved picture and FX7-1; the body at 100 and 400 percent; the three sayings; every key alone; a
// 5 second clip of one attack and its strip (a clip over 3 MB is laid under the out folder, not in proof/: the
// lead's word of Dec 3, 2026, 7:43 PM MT; level-proof.py says its path, bytes and sha256). The moment of each body is the first time it stands whole inside the
// wide window, under the screen's top strip, with the knight not over it, in that attack (still.mjs, --nth seen):
// the giant's Giant Hook, the Captain's Heavy Cleave, and of the Ogre the tell of any of his attacks (the pictures
// carry the attack's name where it is not the Overhead Smash; the Smash's of an older ride then stay until removed).
//   --replay la1-1-none-seed-0      another replay of replays/, or the path of a ride under out/ (ending .json)
//   --pack made                     the packs made of assets-src/ here, in place of the committed ones
//   --only giant,ogre,captain       only the bodies named
//   --out out/work/giants/proof     another folder under out/ for the stills, the clips and the logs
// What it does, in order: (1) refuses a replay whose data set is not this tree's (the page would refuse it after
// minutes); (2) reads the approved FX7-1 out of git (this clone does not check references/approved/ out) into the
// out folder; (3) runs still.mjs once a body, all at once, a log each; (4) runs each part's level-proof.py;
// (5) says, for every still, whether the body stands whole inside its window, and lists the files of proof/ that
// changed. A body that stands outside a window or under the knight at the best time there is, and a clip in
// which the rules stood still, is said in a line
// that begins TO SEE and counted in the last line; the command ends with 1 only where a step failed.
// The out folder grows to about 4.3 GB (the clips' frames and the packs); it is under out/, never committed, and is
// removed by hand once the pictures are read. The whole run took 21 minutes on four cores (MEASURED, 9:25 AM MT).
// Nothing here is in dist/. The times of the game are none of this file's: the moments are named, not timed.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config, ROOT } from '../../../../../tools/lib.mjs';
import { openTs } from '../../../../../tools/load-ts.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/proof';
const REPLAY = typeof a.replay === 'string' ? a.replay : 'la1-1-none-seed-0';
const REPLAY_FILE = REPLAY.endsWith('.json') ? REPLAY : `replays/${REPLAY}.json`;
const PACK = a.pack === 'made' ? [] : ['--pack', 'committed'];
const STILL = 'src/world/bodies/big/dev/still.mjs';
/** The approved picture every sheet stands beside: found by its code among the names of references/approved/. */
const FX7 = '- FX7-1 -';
/** The parts and the looks the page names them by (keys.json, made of the parts). */
const KEYS = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts;
const lookOf = (part) => { const k = KEYS[part]; if (!k) throw new Error(`keys.json holds no part ${part}`); return k.look; };

/**
 * The bodies: the part, the runs of still.mjs (the first is the level's; a second, where there is one, is handed
 * to level-proof.py after it) and the words level-proof.py takes after the approved picture.
 */
const CAPTAIN = 'body-la1-ironclad-captain';
const BODIES = {
  giant: {
    part: 'body-la1-giant-boar-raider',
    runs: [{ dir: 'giant', args: ['--fight', '0', '--moment', 'tell:hook:0.85', '--nth', 'seen', '--clip', '5', '--lead', '1'] }],
  },
  ogre: {
    part: 'body-la1-siege-breaker-ogre',
    // the tell of any of his attacks: the first in which he stands whole in the wide window with the knight not over him
    runs: [{ dir: 'ogre', args: ['--fight', '1', '--moment', 'tell::0.85', '--nth', 'seen', '--clip', '5', '--lead', '1'] }],
    // level-proof.py names its pictures by the attack where it is not the Smash (its own words, line 8)
    facts: 'FACTS-fight1.json', word: { smash: null, quake: 'Quake Stomp', charge: 'Breaker Charge' },
  },
  captain: {
    part: CAPTAIN,
    runs: [
      { dir: 'captain', args: ['--elite', lookOf(CAPTAIN), '--moment', 'tell:Heavy Cleave:0.9', '--nth', 'seen', '--clip', '5', '--lead', '1'] },
      // his arrival, at the wide window
      { dir: 'captain-arrival', args: ['--elite', lookOf(CAPTAIN), '--moment', 'move::0.7', '--windows', 'wide'] },
    ],
  },
};
const only = typeof a.only === 'string' ? a.only.split(',') : Object.keys(BODIES);
for (const n of only) if (!BODIES[n]) { console.error(`big proof: there is no body "${n}" (giant, ogre, captain)`); process.exit(1); }

const say = (line) => console.log(`big proof: ${line}`);
let failed = false;
mkdirSync(at(OUT), { recursive: true });

// (1) the replay is this tree's
if (!existsSync(at(REPLAY_FILE))) { console.error(`big proof: there is no replay ${REPLAY_FILE}`); process.exit(1); }
const replay = JSON.parse(readFileSync(at(REPLAY_FILE), 'utf8'));
const ts = await openTs();
let dataHash = '';
try { dataHash = (await ts.load('src/sim/index.ts')).buildData().hash; } finally { await ts.close(); }
const short = (h) => String(h ?? 'not said').slice(0, 12);
if (replay.dataHash !== dataHash) {
  console.error(`big proof: the replay ${REPLAY_FILE} is of the data set ${short(replay.dataHash)} (build ${replay.buildCommit ?? 'not said'}); this tree's is ${short(dataHash)}. The page refuses it. Nothing was made.`);
  process.exit(1);
}
say(`the replay ${REPLAY_FILE}: data set ${short(replay.dataHash)}, build ${replay.buildCommit ?? 'not said'}, ${replay.steps} steps; this tree: ${spawnSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim()}; packs: ${PACK.length ? 'the committed ones of public/assets/' : 'made of assets-src/'}`);

// (2) the approved FX7-1, out of git
const listed = spawnSync('git', ['ls-tree', '-r', '--name-only', 'HEAD', 'references/approved/'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
const fx7Name = listed.stdout.split('\n').find((n) => n.includes(FX7) && n.endsWith('.png'));
if (!fx7Name) { console.error(`big proof: references/approved/ holds no picture named "${FX7}" at HEAD`); process.exit(1); }
const fx7 = `${OUT}/FX7-1.png`;
if (existsSync(at(fx7Name))) writeFileSync(at(fx7), readFileSync(at(fx7Name)));
else {
  const shown = spawnSync('git', ['show', `HEAD:${fx7Name}`], { cwd: ROOT, maxBuffer: 1 << 28 });
  if (shown.status !== 0) { console.error(`big proof: git could not show ${fx7Name}`); process.exit(1); }
  writeFileSync(at(fx7), shown.stdout);
}
say(`the approved picture: ${fx7Name}`);

// (3) the stills, the strips and the clips: one run of still.mjs a line, all at once
const run = (name, r) => new Promise((done) => {
  const out = `${OUT}/${r.dir}`, log = `${OUT}/${r.dir}.log`;
  const child = spawn(process.execPath, [at(STILL), '--replay', REPLAY, ...PACK, ...r.args, '--out', out], { cwd: ROOT });
  let text = '';
  child.stdout.on('data', (d) => { text += d; });
  child.stderr.on('data', (d) => { text += d; });
  child.on('close', (code) => {
    writeFileSync(at(log), text);
    for (const l of text.split('\n')) if (/big still: (seen: time \d+ is taken|errors|.*never stands|.*holds no fight)/.test(l) || /-rules\.png/.test(l) || /clip: \d+ frames/.test(l)) say(`${r.dir}: ${l.replace('big still: ', '').slice(0, 260)}`);
    if (code !== 0) { failed = true; console.error(`big proof: ${r.dir}: still.mjs ended with ${code}; its words: ${log}`); }
    done(code);
  });
});
const codes = await Promise.all(only.flatMap((n) => BODIES[n].runs.map((r) => run(n, r).then((code) => [r.dir, code]))));
const ended = Object.fromEntries(codes);

// (4) the pictures of proof/, a part at a time
for (const n of only) {
  const b = BODIES[n], [first, ...more] = b.runs;
  if (!existsSync(at(`${OUT}/${first.dir}`)) || !more.every((r) => ended[r.dir] === 0)) { failed = true; console.error(`big proof: ${n}: no picture is made, its stills are not whole`); continue; }
  // the attack the stills hold, where the body's run asks for any: level-proof.py is told its name
  let word = [];
  if (b.word) {
    const held = JSON.parse(readFileSync(at(`${OUT}/${first.dir}/${b.facts}`), 'utf8')).stills.find((x) => x.painter === 'rules' && x.attack)?.attack;
    if (!(held in b.word)) { failed = true; console.error(`big proof: ${n}: the stills hold the attack "${held}", which this script has no name for`); continue; }
    if (b.word[held] !== null) word = [b.word[held]];
    say(`${n}: the stills hold the attack ${held}${word.length ? `: the pictures are named "${word[0]}"` : ''}`);
  }
  const made = spawnSync('python3', [at(`assets-src/${b.part}/level-proof.py`), `${OUT}/${first.dir}`, fx7, ...word, ...more.map((r) => `${OUT}/${r.dir}`)], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
  writeFileSync(at(`${OUT}/${first.dir}.proof.log`), made.stdout + made.stderr);
  if (made.status !== 0) { failed = true; console.error(`big proof: ${n}: level-proof.py ended with ${made.status}: ${made.stderr.trim().split('\n').slice(-2).join(' | ')}`); continue; }
  say(`${n}: ${made.stdout.trim().split('\n').length} pictures of proof/ written (${OUT}/${first.dir}.proof.log)`);
}

// (5) where each body stands in each still, and what changed
let toSee = 0;
const ROOM = { side: 0.75, up: 1.5, down: 0.25 }; // still.mjs, SEEN_BOX: the room a body takes about its feet, in drawn lengths
for (const n of only) {
  const b = BODIES[n], dir = `${OUT}/${b.runs[0].dir}`;
  const factsName = ['FACTS-fight0.json', 'FACTS-fight1.json', 'FACTS-elite-tell.json'].find((f) => existsSync(at(`${dir}/${f}`)));
  if (!factsName) continue;
  const facts = JSON.parse(readFileSync(at(`${dir}/${factsName}`), 'utf8'));
  const L = JSON.parse(readFileSync(at(`assets-src/${b.part}/part.json`), 'utf8')).size.L;
  if (facts.seen?.covered) { toSee += 1; say(`${n}: TO SEE: the knight stands over the body at the time taken (time ${facts.nth})`); }
  for (const s of facts.stills.filter((x) => x.painter === 'rules' && x.file && x.body && x.view)) {
    const halfW = s.width / s.pxPerL / 2, halfH = s.height / s.pxPerL / 2, dx = s.body.x - s.view.x, dy = s.body.y - s.view.y;
    const top = facts.topStrip?.[s.window] ?? 0;
    const inside = dx - ROOM.side * L >= -halfW && dx + ROOM.side * L <= halfW && dy - ROOM.up * L >= -halfH + top * 2 * halfH && dy + ROOM.down * L <= halfH;
    if (!inside) toSee += 1;
    say(`${n}: ${s.window}: step ${s.step}, tick ${s.tick}, ${s.phase} ${s.attack}, time ${facts.nth}: ${inside ? 'whole inside the window, under the top strip' : 'TO SEE: NOT whole inside the window under the top strip'}`);
  }
  // a clip of an attack should hold no step in which the rules stood still (a panel open)
  for (const c of facts.stills.filter((x) => x.clip && x.stepsTheRulesStood > 0)) { toSee += 1; say(`${n}: TO SEE: the clip holds ${c.stepsTheRulesStood} steps in which the rules stood still (a panel was open)`); }
  const cmp = (mode) => facts.stills.filter((x) => x.painter === mode && x.file && x.body).map((x) => `${x.window} ${x.sha256}`).join(' ').replaceAll(mode, '');
  say(`${n}: as the scene's item says it and as the rules say it: ${cmp('item') === cmp('rules') ? 'the same bytes at every window' : 'NOT the same bytes at every window'}; the stand-in's: ${cmp('off') === cmp('rules') ? 'THE SAME (the painted body is not drawn)' : 'other bytes'}`);
  if (cmp('off') === cmp('rules') || cmp('item') !== cmp('rules')) failed = true;
}
const changed = spawnSync('git', ['status', '--short', '--', ...only.map((n) => `assets-src/${BODIES[n].part}/proof`)], { cwd: ROOT, encoding: 'utf8' });
say(`files of proof/ that changed:\n${changed.stdout.trimEnd() || '  none'}`);
say(failed ? 'FAILED: read the lines above' : `done; lines TO SEE: ${toSee}`);
process.exit(failed ? 1 : 0);
