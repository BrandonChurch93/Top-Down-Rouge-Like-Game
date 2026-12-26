import { Container, RenderTexture, Sprite } from 'pixi.js';
import type { LevelScene } from '../contracts/level-scene';
import type { Stage } from '../core/renderer';
import type { WindowSpec } from '../core/window';
import { wholeOf } from '../ui/art-fill';

// One native picture per physical turn, not per event or frame. Render the
// standing tree together, including the stick and guests that blend into it.
// The opaque clear matches the stage; the new floor must not bleed through.
export function turnPicture(stage: Stage, scene: LevelScene, root: Container, source: WindowSpec) {
  const texture = RenderTexture.create({ width: source.width, height: source.height, resolution: 1 });
  const layer = new Container();
  const front = layer.addChild(new Sprite(texture));
  let floor: ReturnType<NonNullable<LevelScene['turnGround']>> = null;
  function releaseFloor() {
    if (!floor) return;
    const old = floor;
    floor = null;
    layer.removeChild(old.root);
    old.drop();
  }
  function drop() {
    try { releaseFloor(); } finally {
      layer.destroy({ children: true });
      texture.destroy(true);
    }
  }
  try {
    stage.renderer.render({ container: root, target: texture, clear: true, clearColor: [0, 0, 0, 1] });
  } catch (error) {
    drop();
    throw error;
  }
  return {
    place({ width, height, deviceScale: d, insets: i }: WindowSpec) {
      releaseFloor();
      const safe = { x: i.left * d, y: i.top * d,
        width: width - (i.left + i.right) * d, height: height - (i.top + i.bottom) * d };
      const { drawn } = wholeOf(safe, source);
      front.position.set(drawn.x, drawn.y);
      front.setSize(drawn.width, drawn.height);
      floor = scene.turnGround?.(width, height, drawn) ?? null;
      if (floor) layer.addChildAt(floor.root, 0);
    },
    draw() { stage.renderer.render(layer); },
    drop,
  };
}
