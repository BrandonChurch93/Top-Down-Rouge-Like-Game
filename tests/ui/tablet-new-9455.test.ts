import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { WindowSpec } from '../../src/core/window';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { PANE } from '../../src/ui/binders/hand-detail';
import { bound } from '../../src/ui/bound';
import { compose } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const { id, moment } = HAND_STANDARD;
const pct = 150;
beforeAll(async () => {
  await widths();
  await loadLayout(id, moment, 'ipad', pct);
});

function read(window: WindowSpec) {
  const core = createCore({ seed: SEED, window, handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  core.act('menu.title.ride');
  stepTo(core, id);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Missing earned hand');
  for (let i = 0; i < handLimit() && (state.run.frozen || state.run.gateTick < hand.inputFrom ||
    core.ui().handMoment?.name !== 'rest'); i++) core.step();
  expect([core.layout().family, core.ui().lesson?.device, core.ui().handMoment?.name, core.ui().handMode,
    hand.handNo, hand.op, core.ui().handOpen]).toEqual(['ipad', 'touch', 'rest', 'pick', 1, 1, 0]);
  expect(hand.cards[0]?.item).toBe('knight_lance');
  expect(hand.cards.every(c => c.isNew && !c.held)).toBe(true);

  const sibling = (m: string) => loadedLayout(id, m, 'ipad', pct);
  const source = sibling(moment)!;
  const bind = (file = source) => bound(id, file, state, core.ui(), true, sibling, core.view(), core.flashing(), 'presenter');
  // A copied layout isn't the live form. It must keep the rank fallback.
  const copy = bind(structuredClone(source));
  expect(copy.elements.some(e => e.children?.some(k => !k.hidden && k.text_key === 'run.card.rank_new'))).toBe(true);
  function shot() {
    const page = compose(bind(), core.layout(), { overScene: true, nameOf, words, deviceScale: window.deviceScale,
      scroll: {}, shut: core.shut, cut: key => !!COMMITTED.parts[key], well: (key, r) => wellOf(COMMITTED, key, r),
      iconWidth: (key, h) => iconWidth(COMMITTED, key, h) });
    const faces = page.controls.filter(c => c.id.startsWith('card:'));
    expect(faces).toHaveLength(4);
    expect(faces.find(c => c.name === PANE)?.id).toBe('card:0');
    const counts = faces.map(face => {
      const labels = face.over.filter(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0 &&
        t.text.replace(/\u2060/g, '').trim() === words('run.card.badge_new'));
      expect(labels.filter(t => t.kind === 'text' && t.rect.y < face.drawn.y && !t.clip && (t.fit ?? 1) >= 1)).toHaveLength(1);
      return labels.length;
    });
    return { counts, lance: faces.find(c => c.name !== PANE && c.id === 'card:0')! };
  }
  const rest = shot();
  expect(core.handRest(rest.lance)).toBe(true);
  core.handRested(settingNumber('level_up_long_press_s'));
  expect(core.ui().handDetail).toEqual({ card: 0 });
  const held = shot();
  expect(core.handLift()).toBe('read');
  expect(core.ui().handDetail).toBeNull();
  const lifted = shot();
  expect(core.ui().handOpen).toBe(0);
  expect(core.replay()!.inputs.some(i => i.type === 'pick')).toBe(false);
  const once = [1, 1, 1, 1];
  expect([rest.counts, held.counts, lifted.counts]).toEqual([once, once, once]);
}

it('keeps one New per selector and open pane at reference density', () => read(windowOf('ipad')));
it('keeps one New per selector and open pane at CSS density', () =>
  read({ ...windowOf('ipad'), name: null, width: 1024, height: 768, deviceScale: 1 }));
it('keeps one New through a long read on a scaled touch tablet', () =>
  read({ ...windowOf('ipad'), name: null, width: 1000, height: 750, deviceScale: 1 }));
