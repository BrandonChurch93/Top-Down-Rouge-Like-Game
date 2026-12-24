// Inspect Pixi's CPU buffers, not just the inputs the picture hands its pipe.
import { expect, it, vi } from 'vitest';
import type { RecoilChart } from '../../../src/scenes/level/recoil';

it('rebuilds on a change of picture kind or connectivity, but repacks chart attributes in place', async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  try {
    const pixi = await import('pixi.js');
    const adapter = pixi.DOMAdapter.get();
    try {
      pixi.DOMAdapter.set({ ...adapter, createCanvas: () => ({ getContext: () => null }) as never });
      const { FlatPicture, FlatPicturePipe, FLAT_PIPE, FLAT_LINE, FLAT_WORD, elementOf } =
        await import('../../../src/scenes/level/flat-picture');
      const stub = {
        uid: 1, limits: { maxBatchableTextures: 8 }, _roundPixels: 0,
        renderPipes: {} as Record<string, unknown>,
      };
      const batch = new pixi.BatcherPipe(stub as never, {
        start() { throw new Error('unexpected draw'); },
        execute() { throw new Error('unexpected draw'); },
      });
      stub.renderPipes.batch = batch;
      const pipe = new FlatPicturePipe(stub as never);
      stub.renderPipes[FLAT_PIPE] = pipe;
      const root = new pixi.Container();
      const first = new pixi.Texture({ source: new pixi.TextureSource({ width: 2, height: 2 }) });
      const sheet = new pixi.TextureSource({ width: 64, height: 64 });
      const texture = new pixi.Texture({ source: sheet, frame: new pixi.Rectangle(16, 8, 32, 16) });
      const prefix = root.addChild(new FlatPicture(first));
      const pic = root.addChild(new FlatPicture(texture));
      const sets: import('pixi.js').InstructionSet[] = [];
      try {
        // A different texture in front makes the slot, index start and vertex base nonzero.
        pic.position.set(11, -7);
        pic.scale.set(2, 3);
        pic.tint = 0x123456;
        pic.alpha = 0.5;
        root.enableRenderGroup();
        root.updateLocalTransform();
        pixi.updateRenderGroupTransforms(root.renderGroup!);

        function build() {
          const set = new pixi.InstructionSet();
          sets.push(set);
          batch.buildStart(set);
          pipe.addRenderable(prefix, set);
          pipe.addRenderable(pic, set);
          batch.buildEnd(set);
          expect(pipe.validateRenderable(pic)).toBe(false);
          return elementOf(pic);
        }

        // Expected records are independent of the current element, including its saved indices.
        const diagonal = [0, 1, 2, 0, 2, 3];
        const opposite = [0, 1, 3, 1, 2, 3];
        const corners = [0, 0, 32, 0, 32, 16, 0, 16];
        const frame = [16, 8, 48, 8, 48, 24, 16, 24];
        const atlas = (pixels: number[]) => pixels.map((n) => n / 64);
        function check(quad: boolean, xy: number[], pixels: number[], indices: number[], flat: boolean) {
          const el = elementOf(pic);
          const b = el._batcher;
          const draw = el._batch;
          expect(el.packAsQuad).toBe(quad);
          expect(b.name).toBe('default');
          expect(b.batchIndex).toBe(1);
          expect(b.batches[0]).toBe(draw);
          expect(draw.elements).toHaveLength(2);
          expect(draw.elements[0]).toBe(elementOf(prefix));
          expect(draw.elements[1]).toBe(el);
          expect(draw.topology).toBe('triangle-list');
          expect(draw.size).toBe(12);
          expect(el._attributeStart).toBe(24);
          expect(el._indexStart).toBe(6);
          expect(el.attributeSize).toBe(4);
          expect(el.indexSize).toBe(6);
          expect(b.attributeSize).toBe(48);
          expect(b.indexSize).toBe(12);
          expect(Array.from(b.indexBuffer.slice(0, 12))).toEqual([...diagonal, ...indices.map((i) => i + 4)]);
          expect(el._textureId).toBe(1);
          expect(draw.textures.textures[1]).toBe(sheet);
          if (flat) expect(b.shader.glProgram.fragment).toContain(FLAT_LINE);
          const { float32View: f, uint32View: w } = b.attributeBuffer;
          const uv = atlas(pixels);
          for (let i = 0; i < 4; i++) {
            const k = 24 + 6 * i;
            expect(Array.from(f.slice(k, k + 4))).toEqual([
              11 + 2 * xy[2 * i]!, -7 + 3 * xy[2 * i + 1]!, uv[2 * i], uv[2 * i + 1],
            ]);
            expect(w[k + 4]).toBe(0x7f563412);
            expect(w[k + 5]).toBe((1 << 16) | (flat ? FLAT_WORD : 0));
            expect(w[6 * i + 5]).toBe(0);
          }
        }

        const quad = build();
        check(true, corners, frame, diagonal, false);
        // Same vertex and index counts as a sprite; the atlas UVs are already final.
        const xy = [1, 2, 28, 1, 30, 15, 3, 14];
        const pixels = [17, 9, 47, 9, 47, 23, 17, 23];
        const chart: RecoilChart = {
          positions: new Float32Array(xy), uvs: new Float32Array(atlas(pixels)), indices: new Uint32Array(diagonal),
        };
        pic.setChart(chart);
        expect(pipe.validateRenderable(pic)).toBe(true);
        const mesh = build();
        expect(mesh).not.toBe(quad);
        check(false, xy, pixels, diagonal, false);

        // New arrays, identical connectivity. Do not call addRenderable or buildEnd here.
        const moved = [-2, 1, 29, 2, 31, 13, 2, 16];
        const inset = [18, 10, 46, 10, 46, 22, 18, 22];
        const next: RecoilChart = {
          positions: new Float32Array(moved), uvs: new Float32Array(atlas(inset)), indices: chart.indices.slice(),
        };
        const owner = mesh._batcher;
        batch.upload(sets[1]!);
        expect(owner.dirty).toBe(false);
        pic.setChart(next);
        pic.flat = true;
        expect(pipe.validateRenderable(pic)).toBe(false);
        pipe.updateRenderable(pic);
        expect(elementOf(pic)).toBe(mesh);
        expect(mesh._batcher).toBe(owner);
        expect(owner.dirty).toBe(true);
        check(false, moved, inset, diagonal, true);

        // Reuse the same object AND index array. Neither identity nor length reveals the flip.
        next.indices.set(opposite);
        pic.setChart(next);
        expect(pipe.validateRenderable(pic)).toBe(true);
        check(false, moved, inset, diagonal, true);
        const flipped = build();
        expect(flipped).not.toBe(mesh);
        check(false, moved, inset, opposite, true);

        pic.setChart(null);
        pic.flat = false;
        expect(pipe.validateRenderable(pic)).toBe(true);
        expect(build()).toBeInstanceOf(pixi.BatchableSprite);
        check(true, corners, frame, diagonal, false);
      } finally {
        for (const set of sets) batch.destroyInstructionSet(set);
        batch.destroy();
        pipe.destroy();
        root.destroy({ children: true });
        texture.destroy(true);
        first.destroy(true);
      }
    } finally {
      pixi.DOMAdapter.set(adapter);
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
