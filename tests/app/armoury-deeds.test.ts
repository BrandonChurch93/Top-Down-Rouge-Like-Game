import { expect, it } from 'vitest';
import { pressedAt } from '../../src/app/inputs/lists';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { targetOf } from '../../src/ui/binders/codex_achievements';
import { nameOf, words } from '../../src/ui/words';
import { composed, makeCore } from './helpers';

it('shows settled Forge Master progress above the list and capped Bound in Union at the Fusions jump', () => {
  const forge = 'achievement_forge_master', union = 'achievement_bound_in_union';
  const achievements = { [forge]: 3, [union]: targetOf(union) + 1 };
  const core = makeCore('wide', undefined, undefined, {
    ...emptyKept(), doors: [...EARNED], records: { achievements },
  });
  core.openScreen('title', 'returning_main');
  core.act('menu.title.main_menu');
  core.act('menu.main.codex');
  const visible = (page: ReturnType<typeof composed>, id: string, done: number) => {
    const progress = words('achievement.progress', { done, count: targetOf(id) });
    const row = page.items.find(item => item.kind === 'text' && item.text.includes(nameOf(id)) && item.text.includes(progress));
    if (row?.kind !== 'text') throw Error('Missing Armoury count: ' + id);
    if (row.clip) {
      expect(row.rect.y).toBeGreaterThanOrEqual(row.clip.y);
      expect(row.rect.y + row.rect.height).toBeLessThanOrEqual(row.clip.y + row.clip.height);
    }
  };
  const first = composed(core);
  visible(first, forge, achievements[forge]);
  const chip = 'menu.codex.section_fusions';
  const jump = pressedAt(chip, first.controls, {});
  expect(jump).not.toBeNull();
  expect(core.act(chip)).toBe('screen');
  const page = composed(core, jump!);
  visible(page, forge, achievements[forge]);
  visible(page, union, targetOf(union));
  expect(achievements[union]).toBe(targetOf(union) + 1);
});
