import type { PictureBend } from '../../contracts/world';

// EN1-2: the lunge and landing cuts each paint an open mouth. Close
// the gap between the teeth without dragging the extended paw up with it.
export function houndBite(key: number, share: number): PictureBend | undefined {
  if (key !== 1 && key !== 2) return;
  const lunge = key === 1;
  const t = lunge ? Math.min(1, share * 1.6) : Math.min(1, (1 - share) * 1.6);
  if (t <= 0) return;
  const close = t * t * (3 - 2 * t);
  const width = lunge ? 116 : 89;
  const hinge = lunge ? 85 : 71;
  const cols = [0, hinge, hinge + 10, width];
  const lip = lunge ? 31 : 34;
  const points = [0, lip - 9, lip, lip + 5, lip + 7, lip + 9, 52].flatMap(y =>
    cols.map(x => {
      const bite = x > hinge ? close : 0;
      const jaw = y === lip + 5 || y === lip + 7;
      return { u: x / width, v: y / 52, du: jaw ? 2 * bite / width : 0,
        dv: (jaw ? -3 : y === lip ? 1 : 0) * bite / 52 };
    }));
  return { dx: 0, dy: 0, from: 0, to: 0, pins: { columns: cols.length, points } };
}
