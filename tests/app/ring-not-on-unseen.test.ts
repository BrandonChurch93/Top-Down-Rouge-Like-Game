// NO RING OF THE FOCUS IS DRAWN ROUND A CONTROL ITS LIST HIDES (the capture builder's finding of Dec 12, 2026,
// 4:25 PM MT, measured on the built page: the focus on a land of the World Map, the map stood where that land
// lies outside its window, and the gold of the ring drawn over the panel beside the map).
//
// How a player comes to it: the focus on a row by the keys or the controller, then the list moved with no press
// of a pointer (a wheel; a page by a key), so the row leaves the window while the focus stays on it.
// game-plan/LEAD-RULINGS.md LR363: "a wheel or a drag after it moves the list freely".
//
// What stood before: the page drew the ring round `drawn` of the control in focus whatever its list showed of
// it (src/app/game.ts, `ringAt`). A control the window cuts is drawn as the part in sight (src/ui/compose.ts:
// its `drawn` ends at the window's edge), so its ring stands inside; a control more than half out of sight
// (`unseen`) keeps its place under the window's edge, and its ring stood there, over whatever lies beside the list.
//
// Held here, under Node, on the Settings and on every tab of the Codex, in each judged window, with every list
// of rows stood at its foot and at its top: the word the page asks for the ring (src/app/focus-ring.ts `ringOn`)
// gives none for a control that is `unseen`, and for every other control the ring it had (`ringAt` of `drawn`),
// which lies within the ring of the list's own window.
// NOT HELD HERE: that the page draws by that word (src/app/game.ts; no test under Node stands a page up).
// No number of the game is typed: the roads are the controls' own names, as tests/app/
// settings-rail-arrows-open-the-group.test.ts types them.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ringAt, ringOn } from '../../src/app/focus-ring';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import type { Rect } from '../../src/ui/window-rule';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAIN = 'menu.title.main_menu';
const TAB = 'tab';
/** The screens walked, by the road a player takes to each from the Title. */
const ROADS: readonly { name: string; road: readonly string[] }[] = [
  { name: 'Settings', road: [SETTINGS] },
  { name: 'Codex', road: [MAIN, 'menu.main.codex'] },
];
/** A list at its top. */
const TOP = 0;

function opened(window: string, road: readonly string[]): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.openScreen('title', 'returning_main');
  for (const id of road) expect(core.act(id), `${window}: ${id}`).not.toBe('none');
  return core;
}
const within = (inner: Rect, outer: Rect): boolean =>
  inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.width <= outer.x + outer.width && inner.y + inner.height <= outer.y + outer.height;

describe('the ring of the focus and a control its list hides', () => {
  it.each(WINDOWS)('%s: no ring for a control that is out of sight; for every other control of a list its own ring, inside the ring of the list\'s window', (window) => {
    const wrong: string[] = [];
    let hidden = 0, shown = 0;
    for (const { name, road } of ROADS) {
      const core = opened(window, road);
      const per = core.layout().pxPerUnit;
      const tabs = [...new Set(composed(core).controls.filter((c) => c.role === TAB && c.enabled).map((c) => c.id))];
      // The screen as it opened, then each of its tabs.
      for (const tab of [null, ...tabs]) {
        if (tab !== null) core.act(tab);
        const who = `${window} ${name} ${core.screen().id}/${core.screen().moment ?? ''}`;
        const lists = composed(core).scrolls.filter((sc) => sc.axis === undefined && sc.place !== true && sc.lead === undefined && sc.over > TOP);
        for (const list of lists) for (const at of [list.over, TOP]) {
          const laid = composed(core, { [list.name]: at });
          const frame = laid.scrolls.find((sc) => sc.name === list.name);
          if (frame === undefined) { wrong.push(`${who}: the list ${list.name} is not laid at ${at}`); continue; }
          const room = ringAt(frame.rect, per).rect;
          for (const c of laid.controls.filter((k) => k.enabled && k.list === list.name)) {
            const ring = ringOn(c, per);
            if (c.unseen) {
              hidden += 1;
              if (ring !== null) wrong.push(`${who}: ${c.id} is out of sight of ${list.name} at ${at} and has a ring`);
              continue;
            }
            shown += 1;
            if (ring === null) { wrong.push(`${who}: ${c.id} is in sight of ${list.name} at ${at} and has no ring`); continue; }
            expect(ring, `${who}: ${c.id}`).toEqual(ringAt(c.drawn, per));
            if (!within(ring.rect, room)) wrong.push(`${who}: the ring of ${c.id} stands outside the ring of ${list.name}'s window at ${at}`);
          }
        }
      }
    }
    console.log(`ring-not-on-unseen: ${window}: ${hidden} controls out of sight, ${shown} in sight`);
    expect(hidden, `${window}: no control out of sight was met: the test holds nothing`).toBeGreaterThan(TOP);
    expect(shown).toBeGreaterThan(TOP);
    expect(wrong).toEqual([]);
  });

  it('no control in focus: no ring; a control in no list: its ring as it was', () => {
    const core = opened(WINDOWS[0]!, [MAIN]);
    const per = core.layout().pxPerUnit;
    expect(ringOn(undefined, per)).toBeNull();
    const free = composed(core).controls.find((c) => c.enabled && c.list === undefined);
    expect(free, 'a control of the Main menu in no list').toBeDefined();
    expect(ringOn(free!, per)).toEqual(ringAt(free!.drawn, per));
  });
});
