import { enemyById, type State } from '../../sim/contract/index';
import { FILE_CARD } from '../../sim/director/file';
import { marchingIn } from '../../sim/enemies/formation';

/** Only a visible regular file can shed a bracket. A file that simply
 * outlasts its arrival grace is still marching, not breaking. */
export class AcolyteBreak {
  private readonly feet = new Map<number, number | null>();

  reset(): void { this.feet.clear(); }

  tick(state: State, life: number): void {
    if (state.meta.level.land !== 8) return;
    const now = state.clock.tick;
    for (const [id, at] of this.feet) {
      const e = enemyById(state, id);
      if (!e || e.gone || e.hp <= 0 || (at !== null && now >= at + life)) this.feet.delete(id);
      else if (at === null) {
        if (marchingIn(e) < 0) this.feet.set(id, now);
        else this.feet.delete(id);
      }
    }
    for (const h of state.hazards) {
      if (h.card !== FILE_CARD || h.phase !== 'tell') continue;
      for (const e of state.enemies) {
        if (e.form === 'regular' && marchingIn(e) === h.own['file']) this.feet.set(e.id, null);
      }
    }
  }

  list(state: State, alpha: number, life: number, draw: (id: number, x: number, y: number, r: number, t: number) => void): void {
    for (const [id, at] of this.feet) {
      if (at === null) continue;
      const e = enemyById(state, id);
      if (!e || e.gone || e.hp <= 0) continue;
      const t = (state.clock.tick + alpha - at) / life;
      if (t >= 0 && t < 1) draw(id, e.prev.x + alpha * (e.pos.x - e.prev.x),
        e.prev.y + alpha * (e.pos.y - e.prev.y), e.radius, t);
    }
  }
}
