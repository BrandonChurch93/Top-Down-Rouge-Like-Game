import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bodyLines } from '../../../src/world/bodies/index';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { needsOf } from '../../../src/world/sheets/levels';

// Neither the pack nor furtherPictures() can tell us about a role missing from both.
const roles = ['battering-rammer', 'camp-looter', 'ogre-knight', 'rookery-gargoyle'];
const lines = bodyLines();

// Only availability matters here. Use the actual source frame names, not an always-present book.
function book(parts: string[]): FrameBook {
  const names = new Set<string>();
  for (const part of parts) {
    const source = JSON.parse(readFileSync(`assets-src/${part}/part.json`, 'utf8')) as { frames: { name: string }[] };
    for (const frame of source.frames) names.add(`${part}/${frame.name}`);
  }
  return (name) => names.has(name) ? { wL: 1, hL: 1, ax: 0.5, ay: 1, baked: true } : null;
}

it.each(roles)('%s: only the regular takes the second picture, and only when loaded', (role) => {
  const look = `enemy_la1_${role.replaceAll('-', '_')}`;
  const first = `body-la1-${role}`, second = `${first}-tougher`;
  const base = role === 'ogre-knight' ? [first, `${first}-elite`] : [first];
  const loaded = book([...base, second]);
  const need = needsOf('LA1.6')?.find((n) => n.look === look && n.form === 'regular' && n.picture === 2);
  expect(need).toBeDefined();

  function drawn(form: string, picture?: number, frames = loaded): string[] {
    const paint = lines.find((l) => l.look === look && l.form === form)!.painter(frames);
    const parts = new Set<string>();
    paint({
      kind: 'enemy', id: 0, look, form, picture, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0,
      angle: 0, arc: 0, facing: 1, t: 0, value: 1, flags: 0, state: 'move',
    }, { now: 0, add: () => {}, picture: (name) => { parts.add(name.split('/')[0]!); } });
    return [...parts];
  }

  expect(drawn('regular')).toEqual([first]);
  expect(drawn('regular', 2, book(base))).toEqual([first]);
  expect(drawn('event', 2)).toEqual([first]);
  expect(drawn('helper', 2)).toEqual([first]);
  if (role === 'ogre-knight') expect(drawn('elite', 2)).toEqual([`${first}-elite`]);
  expect(drawn('regular', 2)).toEqual([second]);
});
