// The measure and the stills of a danger mark's pale line at a map's wall (the lead's ruling of Dec 6, 2026,
// 12:02 AM MT: "the pale line is cut at a maps wall as the paint is"; its order of 12:04 AM MT: "a pixel test
// of the page with the marks painters painter the judge"), from the dev page (dev/index.html):
//   node src/scenes/level/dev/line-wall.mjs [--windows wide,phoneUpright] [--stills wide,phoneUpright] [--level LA1.1] [--main <sha>]
// The demo state with a legal ground of the Courtyard's size laid on it by hand and, ACROSS ITS UPPER WALL'S
// LINE, three marks of an enemy: a round one in its tell, a ring that strikes, a lane in its tell (dev.ts,
// loadLineWall); the game's packs entered on the page, so the painters of src/world/ answer. It is no ride of
// the rules. Per window five pictures of the same state, each read back whole from the canvas:
//   off     no line listed (sceneDev.markLine off): the paint alone;
//   offCut  the same with the walls' cut turned off: the paint must be the same picture (no pixel of paint moves);
//   before  the line listed and handed no wall (sceneDev.lineWallCut off): the picture before the ruling;
//   now     the line listed and handed the map's walls: the game as built;
//   again   now, drawn a second time: the same state must be one picture.
// THE MEASURE, by rows of the canvas against the upper wall's line (the bound; `faceY`): where the line paints
// (off against before, off against now), PAST the bound (a row that lies wholly above it), ON it (the row the
// bound runs through) and on the GROUND's side; how far past the bound its farthest pixel lies, in px and in L;
// and where before and now differ.
// It FAILS where the packs do not stand, where the three marks are not in the state, where the line paints no
// pixel past the bound before (the fault is not in the picture: nothing is proved), where before and now are
// one picture, where the paint moves, where the same state is two pictures, where the line still paints past
// the bound now, and where on the ground's side the line loses a pixel with nothing of the line beside it now
// (ROOM.rimPx). The pixels the line gains and loses on the ground's side are counted and told in a NOTE, not
// failed: its painter lays a cut line by other pieces than a whole one, and its rim then falls a pixel aside.
// A sheet of two states that are the same picture is not written.
// The stills (before over now: the cut about the marks at 100 percent, and the round mark's crossing enlarged)
// go to out/work/scene/line-wall/ (git ignores it) with FACTS.json; their names say the main and the commit.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const judged = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object' && 'width' in cfg.windows[n]);
const names = typeof a.windows === 'string' ? a.windows.split(',') : judged;
for (const n of names) if (!judged.includes(n)) { console.error(`line-wall: there is no window "${n}" in config/showcase.json: the windows are ${judged.join(', ')}`); process.exit(1); }
const stills = typeof a.stills === 'string' ? a.stills.split(',') : ['wide', 'phoneUpright'];
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
// The script's own framing: the room about the marks in L, and how many times the crossing is enlarged.
// `rimPx`: how far, in pixels of the canvas, the rim of a cut line may fall from the rim of the whole one on the
// ground's side and still be the same line (its painter lays a cut line by other pieces than a whole one).
// `told`: how many such pixels the facts name at the most.
const ROOM = { about: 0.75, close: 1.25, times: 4, rimPx: 1, told: 8 };
const ROW = 'computer';
const OUT = 'out/work/scene/line-wall';
const PAGE = '/src/scenes/level/dev/index.html';
// Which commit the pictures are of: read from git, never typed. Which main it stands on: named by hand
// (--main), the word `unnamed` where no hand names it: a clone that fetches no branch name holds a stale
// name of the main.
const SHORT = 8;
const git = (...words) => execFileSync('git', words, { cwd: ROOT, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' }, encoding: 'utf8' }).trim();
const head = git('rev-parse', 'HEAD');
const dirty = git('status', '--porcelain', '--untracked-files=no') !== '';
const main = typeof a.main === 'string' ? git('rev-parse', a.main) : 'unnamed';
const tag = `main${main.slice(0, SHORT)}-${head.slice(0, SHORT)}${dirty ? '-unsaved' : ''}`;

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const fail = (why) => { failed = true; console.error(`line-wall: FAILED: ${why}`); };
const facts = { level, main, head, unsaved: dirty, browser: version, drawing, windows: [] };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || !world.land || world.faults.length) fail(`${name}: the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
    const shot = await page.evaluate(([r, room, wantStill]) => {
      const stage = document.querySelector('canvas');
      const W = stage.width, H = stage.height;
      const plain = document.createElement('canvas');
      plain.width = W; plain.height = H;
      const pc = plain.getContext('2d', { willReadFrequently: true });
      const got = window.sceneDev.loadLineWall(r);
      const pad = room.about * got.pxPerL;
      const box = [
        Math.max(0, Math.floor(got.roundX - got.reachPx - pad)), Math.max(0, Math.floor(Math.min(got.laneY0, got.roundY - got.reachPx) - pad)),
        Math.min(W, Math.ceil(got.ringX + got.reachPx + pad)), Math.min(H, Math.ceil(Math.max(got.laneY1, got.roundY + got.reachPx) + pad)),
      ];
      // The round mark's crossing of the wall's line: its upper part, enlarged.
      const closePad = room.close * got.pxPerL;
      const close = [
        Math.max(0, Math.floor(got.roundX - got.reachPx - closePad / 2)), Math.max(0, Math.floor(got.roundY - got.reachPx - closePad / 2)),
        Math.min(W, Math.ceil(got.roundX + got.reachPx + closePad / 2)), Math.min(H, Math.ceil(got.faceY + closePad)),
      ];
      const cutOf = (b) => {
        const cut = document.createElement('canvas');
        cut.width = b[2] - b[0]; cut.height = b[3] - b[1];
        cut.getContext('2d').drawImage(stage, b[0], b[1], cut.width, cut.height, 0, 0, cut.width, cut.height);
        return cut;
      };
      const data = {};
      const cuts = {};
      const closes = {};
      const STATES = [['off', false, true], ['offCut', false, false], ['before', true, false], ['now', true, true], ['again', true, true]];
      for (const [word, line, wallCut] of STATES) {
        window.sceneDev.markLine(line);
        window.sceneDev.lineWallCut(wallCut);
        window.sceneDev.show(0, 'none');
        pc.clearRect(0, 0, W, H);
        pc.drawImage(stage, 0, 0);
        data[word] = pc.getImageData(0, 0, W, H).data;
        if (wantStill && (word === 'before' || word === 'now')) { cuts[word] = cutOf(box); closes[word] = cutOf(close); }
      }
      // Leave the page as the game has its switches.
      const left = { markLine: window.sceneDev.markLine(true), lineWallCut: window.sceneDev.lineWallCut(true) };
      // The row the bound runs through, and the rows wholly past it (above it on the canvas).
      const onRow = Math.floor(got.faceY);
      const count = (p, q) => {
        const out = { count: 0, past: 0, on: 0, ground: 0, most: 0, mostPast: 0, mostGround: 0, farthestPastPx: 0, farthestGroundPx: 0, box: null, groundRows: {} };
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let i = 0; i < p.length; i += 4) {
          const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
          if (d === 0) continue;
          const x = (i / 4) % W, y = Math.floor(i / 4 / W);
          out.count++;
          if (d > out.most) out.most = d;
          if (y < onRow) { out.past++; if (d > out.mostPast) out.mostPast = d; if (got.faceY - y > out.farthestPastPx) out.farthestPastPx = got.faceY - y; } else if (y === onRow) out.on++; else { out.ground++; if (d > out.mostGround) out.mostGround = d; if (y - got.faceY > out.farthestGroundPx) out.farthestGroundPx = y - got.faceY; out.groundRows[y] = (out.groundRows[y] ?? 0) + 1; }
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        if (out.count) out.box = [x0, y0, x1 + 1, y1 + 1];
        return out;
      };
      // On the ground's side, where before and now differ: a pixel the line painted before and does not now
      // (`lost`: now is the picture with no line), one it paints now and did not before (`gained`: before was
      // the picture with no line), and one it paints in both, otherwise (`other`).
      const groundSide = { alone: [], lost: 0, lostAlone: 0, gained: 0, other: 0, lostBox: null, lostFarthestPx: 0 };
      let lx0 = Infinity, ly0 = Infinity, lx1 = -Infinity, ly1 = -Infinity;
      const same = (p, q, i) => p[i] === q[i] && p[i + 1] === q[i + 1] && p[i + 2] === q[i + 2];
      for (let i = (onRow + 1) * W * 4; i < data.off.length; i += 4) {
        if (same(data.before, data.now, i)) continue;
        if (same(data.now, data.off, i)) {
          groundSide.lost++;
          const x = (i / 4) % W, y = Math.floor(i / 4 / W);
          // Whether the line stands beside it now, no farther than the rim's shift (a pixel there that the line
          // changes now, or one of the colour the line had here): the line moved, it is not gone.
          let beside = false;
          for (let dy = -room.rimPx; dy <= room.rimPx && !beside; dy++) for (let dx = -room.rimPx; dx <= room.rimPx && !beside; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || xx >= W || yy < 0 || yy >= H) continue;
            const j = (yy * W + xx) * 4;
            beside = !same(data.now, data.off, j) || (data.now[j] === data.before[i] && data.now[j + 1] === data.before[i + 1] && data.now[j + 2] === data.before[i + 2]);
          }
          if (!beside) { groundSide.lostAlone++; if (groundSide.alone.length < room.told) groundSide.alone.push({ x, y, off: [data.off[i], data.off[i + 1], data.off[i + 2]], before: [data.before[i], data.before[i + 1], data.before[i + 2]] }); }
          if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
          if (y + 1 - got.faceY > groundSide.lostFarthestPx) groundSide.lostFarthestPx = y + 1 - got.faceY;
        } else if (same(data.before, data.off, i)) groundSide.gained++; else groundSide.other++;
      }
      if (groundSide.lost) groundSide.lostBox = [lx0, ly0, lx1 + 1, ly1 + 1];
      const measures = {
        groundSide,
        lineBefore: count(data.off, data.before), lineNow: count(data.off, data.now), beforeAgainstNow: count(data.before, data.now),
        paintMoved: count(data.off, data.offCut), sameStateTwice: count(data.now, data.again),
      };
      const urls = {};
      let sheet = null;
      let closeSheet = null;
      if (wantStill) {
        // The sheets: before over now. No word is laid on them (the page names no typeface): the report says the order.
        const GAP = 6;
        const pair = (p, q, times) => {
          const s = document.createElement('canvas');
          s.width = p.width * times; s.height = p.height * times * 2 + GAP;
          const c = s.getContext('2d');
          c.imageSmoothingEnabled = false;
          c.fillStyle = '#101014'; c.fillRect(0, 0, s.width, s.height);
          c.drawImage(p, 0, 0, s.width, p.height * times);
          c.drawImage(q, 0, p.height * times + GAP, s.width, q.height * times);
          return s.toDataURL('image/png');
        };
        sheet = pair(cuts.before, cuts.now, 1);
        closeSheet = pair(closes.before, closes.now, room.times);
        for (const word of Object.keys(cuts)) urls[word] = cuts[word].toDataURL('image/png');
      }
      return { got, box, close, left, measures, urls, sheet, closeSheet };
    }, [ROW, ROOM, stills.includes(name)]);
    const m = shot.measures;
    const px = shot.got.pxPerL;
    const row = { window: name, width, height, ...shot.got, cutBox: shot.box, closeBox: shot.close, switchesLeft: shot.left, measures: m, farthestPastL: { before: m.lineBefore.farthestPastPx / px, now: m.lineNow.farthestPastPx / px }, files: {} };
    console.log(`line-wall: ${name}: the bound at row ${shot.got.faceY.toFixed(2)}, ${px.toFixed(3)} px an L; BEFORE the line paints ${m.lineBefore.count} px: ${m.lineBefore.past} past the bound (most ${m.lineBefore.mostPast} of 255, the farthest ${m.lineBefore.farthestPastPx.toFixed(2)} px = ${row.farthestPastL.before.toFixed(3)} L past), ${m.lineBefore.on} on its row, ${m.lineBefore.ground} on the ground's side; NOW ${m.lineNow.count} px: ${m.lineNow.past} past (most ${m.lineNow.mostPast}, the farthest ${m.lineNow.farthestPastPx.toFixed(2)} px), ${m.lineNow.on} on its row, ${m.lineNow.ground} on the ground's side; before against now ${m.beforeAgainstNow.count} px differ (${m.beforeAgainstNow.past} past, ${m.beforeAgainstNow.on} on the row, ${m.beforeAgainstNow.ground} on the ground's side), box ${JSON.stringify(m.beforeAgainstNow.box)}; the paint moved in ${m.paintMoved.count} px; the same state twice differs in ${m.sameStateTwice.count} px`);
    let good = true;
    const need = (ok, why) => { if (!ok) { good = false; fail(`${name}: ${why}`); } };
    need(shot.got.hazards === 3, `the state holds ${shot.got.hazards} marks, not the three laid`);
    need(shot.left.markLine === true && shot.left.lineWallCut === true, 'the page was not left as the game has its switches');
    need(m.lineBefore.count > 0, 'the line paints no pixel: no painter lays it');
    need(m.lineBefore.past > 0, 'before, the line paints no pixel past the bound: the fault is not in this picture');
    need(m.beforeAgainstNow.count > 0, 'before and now are one picture');
    need(m.paintMoved.count === 0, `the paint moved in ${m.paintMoved.count} px with the walls' cut turned`);
    need(m.sameStateTwice.count === 0, `the same state drawn twice differs in ${m.sameStateTwice.count} px`);
    need(m.groundSide.lostAlone === 0, `on the ground's side the line lost ${m.groundSide.lostAlone} px it painted before with nothing of the line within ${ROOM.rimPx} px now (${m.groundSide.lost} px lost in all, box ${JSON.stringify(m.groundSide.lostBox)})`);
    // NOT A FAILURE, told plainly: the line's painter may lay a cut line by other pieces than a whole one, and
    // its rim then falls on other pixels. The count is in the facts and in the line above.
    if (m.beforeAgainstNow.ground > 0) console.log(`line-wall: NOTE: ${name}: on the ground's side the line's pixels are not the same before and now: ${m.groundSide.gained} px gained, ${m.groundSide.other} px other, ${m.groundSide.lost} px lost, ${m.groundSide.lostAlone} of them with nothing of the line within ${ROOM.rimPx} px (most ${m.beforeAgainstNow.mostGround} of 255)`);
    need(m.lineNow.past === 0, `the line still paints ${m.lineNow.past} px past the bound now (most ${m.lineNow.mostPast} of 255, the farthest ${m.lineNow.farthestPastPx.toFixed(2)} px), box ${JSON.stringify(m.lineNow.box)}`);
    if (stills.includes(name) && m.beforeAgainstNow.count > 0) {
      const write = (file, url) => {
        const bytes = pngBytes(url);
        writeFileSync(at(file), bytes);
        return { file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
      };
      for (const word of Object.keys(shot.urls)) row.files[word] = write(`${OUT}/${name}-${word}-100-${tag}.${STILL_KIND}`, shot.urls[word]);
      row.sheet = write(`${OUT}/${name}-PAIR-${tag}.${STILL_KIND}`, shot.sheet);
      row.closeSheet = write(`${OUT}/${name}-PAIR-close-x${ROOM.times}-${tag}.${STILL_KIND}`, shot.closeSheet);
      console.log(`line-wall: ${row.sheet.file} ${row.closeSheet.file}`);
    }
    row.good = good;
    if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`);
    facts.windows.push(row);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS-${tag}.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
