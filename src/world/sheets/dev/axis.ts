// A run that repeats by axis, on a page: the pack `axis` (made by axis.mjs from one picture said four ways:
// no word, `true`, "x", "y") is loaded by the game's own loader and each frame is laid once, larger than its
// pixels, with nothing beside it. Where a side repeats, the linear filter mixes the far side's colour into the
// outermost drawn pixels of the near one; where it is held, it does not. axis.py reads that from the still.
// The page reads no clock and no random number. No part of the built site.
import { Application, Sprite } from 'pixi.js';
import { loadPack } from '../load';

const sheetsAxis = {
  /**
   * Load `pack` from `base`, lay each of `frames` `times` its size in a column, `gap` pixels apart on `ground`,
   * and answer the still with where each lies and what its texture's own style says of its two axes
   * (read back from the picture PixiJS holds, not from pack.json).
   */
  async draw(pack: string, base: string, frames: readonly string[], times: number, gap: number, ground: number): Promise<{ url: string; width: number; height: number; laid: { frame: string; x: number; y: number; w: number; h: number; srcW: number; srcH: number; u: string; v: string }[] }> {
    const loaded = await loadPack(pack, base);
    const got = frames.map((f) => { const t = loaded.textures.get(f); if (!t) throw new Error(`the pack ${pack} holds no frame ${f}`); return t; });
    const width = gap * 2 + Math.max(...got.map((t) => t.width)) * times;
    const height = gap + got.reduce((sum, t) => sum + t.height * times + gap, 0);
    const canvas = document.getElementById('stage') as HTMLCanvasElement;
    const app = new Application();
    await app.init({ canvas, width, height, background: ground, antialias: false, resolution: 1, autoDensity: false, autoStart: false, preference: 'webgl', preserveDrawingBuffer: true });
    const laid = [];
    let y = gap;
    for (const [i, t] of got.entries()) {
      const s = new Sprite(t);
      s.anchor.set(0, 0);
      s.position.set(gap, y);
      s.scale.set(times);
      app.stage.addChild(s);
      laid.push({ frame: frames[i]!, x: gap, y, w: t.width * times, h: t.height * times, srcW: t.width, srcH: t.height, u: String(t.source.style.addressModeU), v: String(t.source.style.addressModeV) });
      y += t.height * times + gap;
    }
    app.render();
    return { url: canvas.toDataURL('image/png'), width, height, laid };
  },
};
declare global { interface Window { sheetsAxis: typeof sheetsAxis } }
window.sheetsAxis = sheetsAxis;
