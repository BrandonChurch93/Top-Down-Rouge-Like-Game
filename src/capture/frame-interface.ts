// The frame interface (kit/05-ARCHITECTURE.md, The frame interface): one object on `window`.
// Every helper command and the final render talk to the page through it and through nothing else.
//
//   window.showcase.ready                      a promise: everything is loaded
//   window.showcase.info()                     frame rate, format, tier, hashes, versions, stand-ins, the scene's counts
//   window.showcase.setFormat(name)            a name of `formats.game` of the config
//   window.showcase.setWindow(nameOrSpec)      a name of `windows`, or { width, height, insets?, touch?, deviceScale? }
//   window.showcase.setDiagnostic(name)        'none', 'standins', 'windows'
//   window.showcase.setTier(name)              'preview', 'final' (both empty until the film addendum)
//   window.showcase.renderFrame(frame, opts?)  draws one clean frame; resolves when it is drawn
//   window.showcase.framePng(frame, opts?)     the same, and resolves to the frame as a PNG data address
//   window.showcase.probe()                    in `probe` mode: the pictures shown so far and their times
//
// Calls the later phases add (a replay by name, a tick of it, the text size, a screen by its key,
// the hash of the rules' state, the count of sound events) are not built in Phase 0.
import config from 'virtual:showcase-config';
import { VERSION } from 'pixi.js';
import type { Address } from '../app/mode';
import { createStage, finish, type Stage } from '../core/renderer';
import { frameAt } from '../core/time';
import { noInsets, type Insets, type WindowSpec } from '../core/window';
import { buildModel } from '../scenes/test/model';
import { frameRate, planSources, referenceShapes, PLAN_COMMIT } from '../scenes/test/plan';
import { STAND_INS } from '../scenes/test/standins';
import { DIAGNOSTICS, TestSceneView, type Diagnostic } from '../scenes/test/view';

export interface WindowAsk {
  width: number;
  height: number;
  insets?: Partial<Insets>;
  touch?: boolean;
  deviceScale?: number;
}
export interface FrameOptions {
  /** The interface over the field, on or off. The test scene has none; the switch is kept for the screens. */
  interface?: boolean;
}
export interface FrameReport {
  frame: number;
  time: number;
  window: string | null;
  width: number;
  height: number;
  capRow: string;
  cap: number;
  enemiesAlive: number;
}

export interface FrameInterface {
  ready: Promise<void>;
  info(): Record<string, unknown>;
  setFormat(name: string): void;
  setWindow(ask: string | WindowAsk): void;
  setDiagnostic(name: string): void;
  setTier(name: string): void;
  renderFrame(frame: number, options?: FrameOptions): Promise<FrameReport>;
  framePng(frame: number, options?: FrameOptions): Promise<string>;
  probe(): Record<string, unknown>;
}

declare global {
  interface Window { showcase: FrameInterface }
}

/**
 * What an object HOLDS under a name, and nothing it inherits: a plain lookup finds `constructor`, `toString`
 * and the like in every object, so a mistyped name was given a "window" of no width (row O3307;
 * tests/capture/frame-window-name.test.ts).
 */
const held = <T>(of: Record<string, T>, name: string): T | undefined => (Object.hasOwn(of, name) ? of[name] : undefined);

/** A window of the config by its name, with its reference shape's scale and touch; a name that is none is refused with the names there are. */
export function namedWindow(name: string): WindowSpec {
  const w = held(config.windows, name);
  if (!w) throw new Error(`There is no window "${name}". The windows are: ${Object.keys(config.windows).join(', ')}.`);
  const ref = held(referenceShapes, name);
  if (!ref) throw new Error(`The window "${name}" has no reference shape in the plan (game-plan/BALANCE-feel.md, section 1).`);
  return { name, width: w.width, height: w.height, deviceScale: ref.deviceScale, touch: ref.touch, insets: noInsets() };
}

function askedWindow(ask: WindowAsk): WindowSpec {
  if (!Number.isInteger(ask.width) || !Number.isInteger(ask.height) || ask.width <= 0 || ask.height <= 0) {
    throw new Error(`A window needs a whole width and height above 0, got ${ask.width} by ${ask.height}.`);
  }
  return {
    name: null, width: ask.width, height: ask.height,
    deviceScale: ask.deviceScale ?? 1, touch: ask.touch ?? false,
    insets: { ...noInsets(), ...ask.insets },
  };
}

function realWindow(): WindowSpec {
  const scale = window.devicePixelRatio || 1;
  return {
    name: null,
    width: Math.max(1, Math.round(window.innerWidth * scale)),
    height: Math.max(1, Math.round(window.innerHeight * scale)),
    deviceScale: scale,
    // LR515, point (d): no touch when the primary pointer is fine.
    touch: window.matchMedia('(pointer: coarse)').matches,
    insets: noInsets(),
  };
}

export function installFrameInterface(canvas: HTMLCanvasElement, address: Address): FrameInterface {
  const mode = address.mode;
  const played = mode !== 'capture';
  let stage: Stage | null = null;
  let scene: TestSceneView | null = null;
  let spec: WindowSpec = address.window ? namedWindow(address.window) : mode === 'capture' ? namedWindow(config.formats[0]!) : realWindow();
  let format: string | null = spec.name;
  let tier = 'preview';
  let diagnostic: Diagnostic = 'none';
  let contextLost = false;
  const shown = { pictures: 0, within: 0, slowestSecondPictures: Infinity, secondStart: 0, secondCount: 0, last: -1, seconds: 0 };

  function need(): { stage: Stage; scene: TestSceneView } {
    if (!stage || !scene) throw new Error('The frame interface is not ready. Wait for window.showcase.ready.');
    return { stage, scene };
  }

  function layout(): void {
    if (!stage) return;
    scene?.destroy();
    stage.renderer.resize(spec.width, spec.height);
    // In capture one canvas pixel is one screen pixel. Played, the canvas is fitted to the page.
    const fit = played ? Math.min(window.innerWidth / spec.width, window.innerHeight / spec.height) : 1;
    canvas.style.width = `${spec.width * fit}px`;
    canvas.style.height = `${spec.height * fit}px`;
    scene = new TestSceneView(stage, buildModel(config.seed, spec));
    scene.setDiagnostic(diagnostic);
  }

  function draw(frame: number): FrameReport {
    const { stage: st, scene: sc } = need();
    if (!Number.isInteger(frame) || frame < 0) throw new Error(`A frame index is a whole number from 0 up, got ${frame}.`);
    const state = sc.draw(frame);
    finish(st);
    return {
      frame, time: state.time, window: spec.name, width: spec.width, height: spec.height,
      capRow: sc.model.row, cap: sc.model.cap, enemiesAlive: state.enemiesAlive,
    };
  }

  // The played modes: the scene plays by itself, a frame for each picture the browser shows.
  function play(): void {
    let start = -1;
    let size = `${window.innerWidth}x${window.innerHeight}x${window.devicePixelRatio}`;
    const within = 1000 / frameRate.value;
    const tick = (now: number) => {
      requestAnimationFrame(tick);
      // While the graphics context is gone nothing is drawn; when it is back the pictures go on.
      if (!stage || stage.context.lost()) return;
      if (start < 0) start = now;
      const sizeNow = `${window.innerWidth}x${window.innerHeight}x${window.devicePixelRatio}`;
      if (sizeNow !== size) {
        size = sizeNow;
        if (!address.window) spec = realWindow();
        layout();
      }
      need().scene.draw(frameAt((now - start) / 1000, frameRate.value));
      if (shown.last >= 0) {
        const gap = now - shown.last;
        // A picture counts as on time when it came within one picture of `frame_cap`, with a tenth of slack.
        if (gap <= within * 1.1) shown.within++;
        if (now - shown.secondStart >= 1000) {
          shown.slowestSecondPictures = Math.min(shown.slowestSecondPictures, shown.secondCount);
          shown.secondStart = now;
          shown.secondCount = 0;
        }
      } else {
        shown.secondStart = now;
      }
      shown.secondCount++;
      shown.pictures++;
      shown.last = now;
      shown.seconds = (now - start) / 1000;
    };
    requestAnimationFrame(tick);
  }

  const ready = (async () => {
    stage = await createStage(canvas, spec.width, spec.height);
    // What the page says of itself keeps that the context was lost once, for the probe (tools/probe.mjs).
    stage.context.onChange((event) => { if (event === 'lost') contextLost = true; });
    layout();
    if (played) play();
  })();

  const api: FrameInterface = {
    ready,
    info() {
      const sc = scene;
      return {
        name: config.name,
        mode,
        frameRate: frameRate.value,
        frameRateFrom: `${frameRate.file}:${frameRate.line} (frame_cap)`,
        format,
        formats: config.formats,
        tier,
        tiers: config.tiers,
        seed: config.seed,
        window: spec,
        view: sc ? sc.model.view : null,
        capRow: sc ? sc.model.row : null,
        cap: sc ? sc.model.cap : null,
        capOrdinary: sc ? sc.model.capOrdinary : null,
        scene: 'test',
        counts: sc ? sc.counts() : null,
        diagnostic,
        diagnostics: DIAGNOSTICS,
        standIns: STAND_INS,
        hashes: config.hashes,
        planCommit: PLAN_COMMIT,
        planSources,
        versions: { ...config.versions, 'pixi.js (running)': VERSION },
        renderer: stage ? `WebGL ${stage.renderer.context.webGLVersion}` : null,
        contextLost,
      };
    },
    setFormat(name) {
      if (!config.formats.includes(name)) throw new Error(`There is no format "${name}". The formats are: ${config.formats.join(', ')}.`);
      spec = namedWindow(name);
      format = name;
      layout();
    },
    setWindow(ask) {
      spec = typeof ask === 'string' ? namedWindow(ask) : askedWindow(ask);
      format = spec.name;
      layout();
    },
    setDiagnostic(name) {
      if (mode === 'live') throw new Error('The diagnostic views exist outside live only.');
      if (!DIAGNOSTICS.includes(name as Diagnostic)) throw new Error(`There is no diagnostic view "${name}". The views are: ${DIAGNOSTICS.join(', ')}.`);
      diagnostic = name as Diagnostic;
      scene?.setDiagnostic(diagnostic);
    },
    setTier(name) {
      if (!Object.hasOwn(config.tiers, name)) throw new Error(`There is no tier "${name}". The tiers are: ${Object.keys(config.tiers).join(', ')}.`);
      tier = name;
    },
    async renderFrame(frame, _options) {
      await ready;
      return draw(frame);
    },
    async framePng(frame, _options) {
      await ready;
      draw(frame);
      // Read in the same task as the drawing, so the canvas still holds the frame.
      return canvas.toDataURL('image/png');
    },
    probe() {
      return {
        mode,
        seconds: shown.seconds,
        pictures: shown.pictures,
        shareOnTime: shown.pictures > 1 ? shown.within / (shown.pictures - 1) : null,
        slowestSecondPictures: Number.isFinite(shown.slowestSecondPictures) ? shown.slowestSecondPictures : null,
        contextLost,
        resultsScreen: 'not built in Phase 0',
      };
    },
  };
  if (address.diagnostic) {
    ready.then(() => api.setDiagnostic(address.diagnostic!)).catch(() => undefined);
  }
  window.showcase = api;
  return api;
}
