// THE SCENE'S SMALL BARS AS THE PAGE READS THEM (the keeper's row O1829; src/app/world.ts `barsSeen`, the page's
// lines of src/app/game.ts that hand them to src/ui/small-bar-part.ts `smallBarParts`). A scene before the doors
// `listedBars` and `pictureCamera`, and one with no picture yet, give nothing: the marks then stand as they stood.
// With both, the bars and the camera are the scene's own and the frame and the unit are the bars' painter's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { barsSeen } from '../../src/app/world';
import { settingNumber } from '../../src/data/index';
import type { ListedBar, Shown } from '../../src/ui/small-bar-part';
import { frameInfo } from '../../src/world/index';
import { FIELD_UNIT_SETTING, HEALTH_FRAMES } from '../../src/world/marks/field';

describe('the small bars the scene hands the page (O1829)', () => {
  const unit = settingNumber(FIELD_UNIT_SETTING);
  const bars: readonly ListedBar[] = [{ id: unit, x: unit, y: unit + unit, size: unit }];
  const cam: Shown = { x: unit, y: unit, w: unit + unit, h: unit };

  it('a scene with no such door hands nothing', () => {
    expect(barsSeen({})).toBeNull();
    expect(barsSeen({ pictureCamera: () => cam })).toBeNull();
    expect(barsSeen({ listedBars: () => bars })).toBeNull();
  });

  it('a scene with no picture yet hands nothing', () => {
    expect(barsSeen({ listedBars: () => bars, pictureCamera: () => null })).toBeNull();
  });

  it('with both doors the bars and the camera are the scene\'s, the frame and the unit the painter\'s', () => {
    const seen = barsSeen({ listedBars: () => bars, pictureCamera: () => cam });
    expect(seen).not.toBeNull();
    expect(seen!.bars).toBe(bars);
    expect(seen!.cam).toBe(cam);
    expect(seen!.track).toEqual(frameInfo(HEALTH_FRAMES.track));
    expect(seen!.unitL).toBe(unit);
  });
});
