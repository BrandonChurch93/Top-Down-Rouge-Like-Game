import { expect, it } from 'vitest';
import { stallSteel } from '../../src/ui/binders/g2/stall-steel';

it('fits Steel on either side of the painted stirrup, adding rear armour only from War Barding', () => {
  // Stirrup centre x and original menu painting height.
  const stirrups = {
    mount_aurochs: [252, 403], mount_destrier: [238, 401], mount_giant_boar: [236, 409],
    mount_gryphon: [242, 411], mount_ninth: [250, 383], mount_sabre_cat: [229, 400],
    mount_war_bear: [211, 437], mount_war_wolf: [235, 358], mount_wingless_drake: [277, 390],
  };
  for (const [mount, [boot, height]] of Object.entries(stirrups)) {
    for (const rank of [0, 1, 2, 3]) {
      const names: string[] = [];
      stallSteel(mount, rank, (name, x, y, w, h, angle = 0, ax = 0.5, ay = 0.5) => {
        names.push(name);
        expect(w).toBeGreaterThan(0);
        expect(h).toBeGreaterThan(0);
        for (const dx of [-ax * w, (1 - ax) * w]) {
          for (const dy of [-ay * h, (1 - ay) * h]) {
            const px = x + dx * Math.cos(angle) - dy * Math.sin(angle);
            const py = y + dx * Math.sin(angle) + dy * Math.cos(angle);
            expect(name.endsWith(':rear') ? boot - px : px - boot, mount).toBeGreaterThan(0);
            expect(py).toBeGreaterThan(125);
            expect(py).toBeLessThan(height - 50);
          }
        }
      });
      const frame = `mount-destrier/steel-${rank}-horse-halt-1`;
      expect(names).toEqual(rank === 0 ? [] : rank === 1 ? [frame] : [frame + ':rear', frame + ':front']);
    }
  }
});
