// STAND-IN of the app for the level's scene, behind src/app/scene.ts, until agent F's scene is on main:
// a flat ground, the rider and every enemy as a disc, placed by the state's view. No number of the game:
// the colours are the data's (styles.json), a body's size is its own radius where the state gives one.
import { Container, Graphics } from 'pixi.js';
import styles from '../../data/ui/styles.json';
import { parsePaint } from '../../ui/compose';
import type { CreateLevelScene, LevelScene } from '../../contracts/level-scene';
import type { State } from '../../sim/contract/index';

export const createLevelScene: CreateLevelScene = (): LevelScene => {
  const root = new Container();
  const g = new Graphics();
  root.addChild(g);
  let width = 1;
  let height = 1;
  const ground = parsePaint(styles.icon_colors.dark)!.color;
  const rider = parsePaint(styles.hl_color)!.color;
  const foe = parsePaint(styles.treatments.danger.color)!.color;
  return {
    root,
    resize(w, h) { width = w; height = h; },
    tick() { /* the stand-in keeps nothing between ticks */ },
    draw(state: State) {
      const pxPerL = Math.min(width / state.view.w, height / state.view.h);
      const cx = state.rider.pos.x;
      const cy = state.rider.pos.y;
      const at = (p: { x: number; y: number }): { x: number; y: number } => ({ x: width / 2 + (p.x - cx) * pxPerL, y: height / 2 + (p.y - cy) * pxPerL });
      g.clear();
      g.rect(0, 0, width, height).fill({ color: ground });
      // The ground's grid, one line per L, so that riding shows.
      const lines = new Graphics();
      void lines;
      for (let x = Math.ceil(cx - state.view.w / 2); x <= cx + state.view.w / 2; x++) { const p = at({ x, y: cy }); g.rect(p.x, 0, 1, height).fill({ color: rider, alpha: 0.08 }); }
      for (let y = Math.ceil(cy - state.view.h / 2); y <= cy + state.view.h / 2; y++) { const p = at({ x: cx, y }); g.rect(0, p.y, width, 1).fill({ color: rider, alpha: 0.08 }); }
      for (const e of state.enemies) { const p = at(e.pos); g.circle(p.x, p.y, pxPerL / 4).fill({ color: foe }); }
      const p = at(state.rider.pos);
      g.circle(p.x, p.y, pxPerL / 3).fill({ color: rider });
    },
    setDiagnostic() { /* none in the stand-in */ },
    standIns: () => [{ id: 'app.level-scene', what: 'The whole scene of the level: a flat ground with a grid, the rider and each enemy as a disc.', endsWhen: 'src/scenes/level/ (createLevelScene) is on main and src/app/scene.ts names it.' }],
    reset() { g.clear(); },
    destroy() { root.destroy({ children: true }); },
  };
};
