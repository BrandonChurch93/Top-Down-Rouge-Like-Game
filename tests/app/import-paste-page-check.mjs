// node tests/app/import-paste-page-check.mjs [--window=<name>]
// Use a fresh profile. Pasting directly fills the canvas; a click/tap instead
// offers a masked clipboard suggestion alongside Open File. When read access
// is refused, the same dialog must open with Continue disabled. No import is
// confirmed here, and neither save codes nor clipboard text leave the page.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { trueWindow } from './true-window.mjs';

/** The check's own patience (no number of the game): the pause after a press, in ms, and how often a group is tried. */
const SETTLE_MS = 400;
const HALF = 2;
/** The windows and how each presses the box. */
const WINDOWS = { wide: 'mouse', phoneUpright: 'finger' };
const ROUNDS = ['keys', 'press', 'refused'];
const ALLOWED = ['clipboard-read', 'clipboard-write'];
const GEAR = 'settings', IMPORT = 'menu.settings.import', EXPORT = 'menu.settings.export';
const TAB = 'menu.settings.group_';
const SCREEN = 'import_save', BOX = 'paste_box', CONTINUE = 'menu.common.continue';
const CHORD = 'ControlOrMeta+V';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? Object.keys(WINDOWS) : [arg('window')];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, line) => { if (!ok) bad += 1; console.log(`import-paste: ${ok ? 'PASS' : 'FAIL'}  ${line}`); };
console.log(`import-paste: drawing with ${drawing}`);

try {
  for (const name of windows) {
    const how = WINDOWS[name] ?? 'mouse';
    for (const round of ROUNDS) {
      // The keys' round is the computer's: a phone has no paste chord.
      if (round === 'keys' && how !== 'mouse') continue;
      const context = await browser.newContext(trueWindow(name).context);
      // The page's own Export needs the writing in every round; the reading is told allowed in all but the refused.
      await context.grantPermissions(round === 'refused' ? ['clipboard-write'] : ALLOWED, { origin: new URL(site.url).origin });
      const page = await context.newPage();
      const thrown = [];
      page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game&save=page`);
      await page.evaluate(async () => { await window.showcase.ready; });
      await page.bringToFront();

      // The Settings from the Title, the Save group, Export (the code on the clipboard), Import: by the doors.
      const opened = await page.evaluate(async ({ settle, gear, tab, exp, imp, canRead }) => {
        const g = window.game;
        const wait = () => new Promise((next) => setTimeout(next, settle));
        g.core.act(gear); await wait(); await g.draw();
        for (const id of g.controls().map((c) => c.id).filter((id) => id.startsWith(tab))) {
          if (g.controls().some((c) => c.id === exp)) break;
          g.core.act(id); await wait(); await g.draw();
        }
        g.core.act(exp); await wait(); await g.draw();
        window.expectedCode = canRead ? (await navigator.clipboard.readText().catch(() => '')).trim() : '';
        g.core.act(imp); await wait(); await g.draw();
        return window.expectedCode.length > 0;
      }, { settle: SETTLE_MS, gear: GEAR, tab: TAB, exp: EXPORT, imp: IMPORT, canRead: round !== 'refused' });
      const read = () => page.evaluate(async ({ settle, box, go }) => {
        const g = window.game;
        await new Promise((next) => setTimeout(next, settle));
        await g.draw();
        const c = document.querySelector('canvas'); const r = c.getBoundingClientRect();
        const view = g.core.view() ?? {};
        return {
          id: g.screen().id, moment: g.screen().moment, empty: view.pasted === '', matches: !!window.expectedCode && view.pasted === window.expectedCode,
          preview: (view.facts ?? null) !== null,
          box: g.controls().find((k) => k.id === box) ?? null, go: g.controls().find((k) => k.id === go) ?? null,
          canvas: { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height },
        };
      }, { settle: SETTLE_MS, box: BOX, go: CONTINUE });
      /** The middle of a box of the canvas's own dots, in the page's points. */
      const middle = (box, canvas) => ({
        x: canvas.x + ((box.x + box.width / HALF) * canvas.width) / canvas.dotsWide,
        y: canvas.y + ((box.y + box.height / HALF) * canvas.height) / canvas.dotsHigh,
      });

      const before = await read();
      const empty = (at) => at.id === SCREEN && at.empty && !at.preview && at.go?.enabled === false;
      say(empty(before) && before.box !== null && before.box.enabled === true, `${name}, ${round}: Import Save stands (${before.id}/${before.moment}), the box empty, CONTINUE dim`);
      if (round !== 'refused') say(opened, `${name}, ${round}: Export put a code on the clipboard`);
      if (!empty(before) || before.box === null) { await context.close(); continue; }

      const panel = page.getByRole('dialog');
      const next = panel.getByRole('button', { name: 'CONTINUE' });
      if (round === 'keys') await page.keyboard.press(CHORD);
      else {
        const at = middle(before.box, before.canvas);
        if (how === 'finger') await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
        await panel.waitFor({ timeout: 4000 });
      }
      const after = await read();
      if (round === 'keys') {
        say(after.id === SCREEN && after.matches && !(await panel.count()), `${name}, keys: direct paste fills only the canvas box`);
        say(after.go?.enabled === true, `${name}, keys: canvas CONTINUE enabled`);
        await page.evaluate((go) => { window.game.core.act(go); }, CONTINUE);
      } else {
        say(empty(after), `${name}, ${round}: the canvas remains empty before CONTINUE`);
        const field = panel.locator('textarea');
        if (round === 'refused') {
          say(await field.evaluate(el => !el.value) && await next.isDisabled(), `${name}, refused: empty field and disabled CONTINUE`);
          await panel.getByRole('button', { name: 'CANCEL' }).click();
        } else {
          say(await field.evaluate(el => !!el.value && el.value === window.expectedCode &&
            getComputedStyle(el).webkitTextSecurity === 'disc'), `${name}, press: masked clipboard suggestion`);
          say(await next.isEnabled() && await panel.getByRole('button', { name: 'OPEN FILE' }).isVisible(),
            `${name}, press: CONTINUE and OPEN FILE both available`);
          if (how === 'finger') await next.tap({ timeout: 3000 }); else await next.click({ timeout: 3000 });
        }
      }
      if (round !== 'refused') {
        const shown = await read();
        say(shown.id === SCREEN && shown.preview && shown.matches, `${name}, ${round}: CONTINUE previews the exported profile`);
      }
      say(thrown.length === 0, `${name}, ${round}: ${thrown.length} page errors`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(bad === 0 ? 'import-paste: PASS' : `import-paste: FAIL (${bad})`);
process.exit(bad === 0 ? 0 : 1);
