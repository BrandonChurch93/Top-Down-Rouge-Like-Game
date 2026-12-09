// The unit parts of the five status marks as the painter builds them (status.ts, statusMarkParts), written
// as a list a sheet's script can draw at any size (dev/status-sheet.py): the shapes alone, on no floor and
// over no body. The picture of the game is the dev page's still (dev/status-still.mjs), not this.
//
//   STATUS_OUT=/tmp/status-parts.json npx vitest run -c src/world/marks/dev/status-parts.config.ts
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { STATUS_MARK, STATUS_MARK_LOOKS, statusMarkParts } from '../status';

it('writes the unit parts of the five status marks', () => {
  const marks = STATUS_MARK_LOOKS.map((look) => ({ look, parts: statusMarkParts(look) }));
  writeFileSync(process.env.STATUS_OUT ?? '/tmp/status-parts.json', JSON.stringify({ rim: STATUS_MARK.rim, gap: STATUS_MARK.gap, outline: STATUS_MARK.outline, marks }));
});
