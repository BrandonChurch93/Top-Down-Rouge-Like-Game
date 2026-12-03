// The proof build's own page (game-plan/PACKS.md section 12, the proof run): the pack pages as the game
// composes and paints them, behind the same doorway the game will open them by, with the test adapter's
// store scripted from the address. It is in no build made with `packs` off (src/packs/build/build.mjs), and
// it stands until the door on Main is wired (the screens' package): then the proof run goes in by the door.
//
//   packs.html?pack=<id>&text=<per cent>&network=off&payments=off&products=off&next=paid,cancelled,...
//
// A press on a control acts on the pages; Escape or the browser's Back is Back. `window.__packs` gives the
// proof run the store's record and the calls made.
import { Container } from 'pixi.js';
import { createDoorways } from '../../app/doorways/index';
import { createStage } from '../../core/renderer';
import { compose } from '../../ui/compose';
import type { Composed } from '../../ui/compose';
import { ScreenPainter } from '../../ui/paint';
import { layoutWindow, textScales } from '../../ui/window-rule';
import { nameOf, words } from '../../ui/words';
import { testStore } from '../proof-entry';

const PCT = 100; // per cent: a unit

function fault(e: unknown): void {
  const pre = document.createElement('pre');
  pre.id = 'fault';
  pre.textContent = e instanceof Error ? `${e.message}\n\n${e.stack ?? ''}` : String(e);
  document.body.append(pre);
}

async function start(): Promise<void> {
  const ask = new URLSearchParams(location.search);
  const { packPages: pages, phone } = createDoorways();
  if (pages === null) throw new Error('This build was made with `packs` off: it holds no pack page.');
  for (const [word, set] of [['network', testStore.network], ['payments', testStore.payments], ['products', testStore.products]] as const) {
    if (ask.get(word) === 'off') set(false);
  }
  const next = ask.get('next');
  if (next !== null) testStore.next(...(next.split(',') as Parameters<typeof testStore.next>));
  const scales = textScales().map((s) => s * PCT);
  const textPct = scales.includes(Number(ask.get('text'))) ? Number(ask.get('text')) : scales[0]!;

  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const win = () => {
    const deviceScale = window.devicePixelRatio || 1;
    return { name: null, width: Math.max(1, Math.round(window.innerWidth * deviceScale)), height: Math.max(1, Math.round(window.innerHeight * deviceScale)), deviceScale, touch: !window.matchMedia('(pointer: fine)').matches, insets: { top: 0, right: 0, bottom: 0, left: 0 } };
  };
  let w = win();
  const stage = await createStage(canvas, w.width, w.height);
  const painter = new ScreenPainter();
  const root = new Container();
  root.addChild(painter.root);
  let composed: Composed | null = null;
  let drawing = 0;

  async function draw(): Promise<void> {
    const turn = ++drawing;
    w = win();
    const lay = layoutWindow(w);
    const file = await pages!.layout(lay.family, textPct);
    if (turn !== drawing) return;
    composed = file === null ? null : compose(file, lay, { overScene: false, words, nameOf, deviceScale: w.deviceScale });
    stage.renderer.resize(w.width, w.height);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    painter.show(composed, null, null);
    stage.renderer.render(root);
  }
  /** Draw now, and again when what was asked of the store has answered (the pages' model says when: src/packs/pages.ts). */
  const settled = (pages as typeof pages & { settled?: () => Promise<void> }).settled;
  const redraw = (): void => {
    void draw().catch(fault);
    if (settled !== undefined) void settled().then(draw).catch(fault);
  };

  canvas.addEventListener('pointerup', (e) => {
    const x = e.clientX * w.deviceScale;
    const y = e.clientY * w.deviceScale;
    const hit = composed?.controls.filter((c) => c.enabled && x >= c.hit.x && x < c.hit.x + c.hit.width && y >= c.hit.y && y < c.hit.y + c.hit.height).at(-1);
    if (hit === undefined) return;
    if (pages.act(hit.id)) void phone.haptic('light');
    redraw();
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { pages.back(); redraw(); } });
  window.addEventListener('resize', redraw);
  phone.onBack(() => { pages.back(); redraw(); });
  phone.onResume(() => { void pages.returned().then(redraw); });

  await pages.launch();
  pages.open();
  const pack = ask.get('pack');
  if (pack !== null) pages.act(`packs.card.${pack}`);
  // The proof run scripts the store (approve, decline, refund) and asks for the picture again.
  // `drawn` answers when the picture asked last stands; `family` is the shape the window rule gives this window.
  const drawn = async (): Promise<void> => { if (settled !== undefined) await settled(); await draw(); };
  Object.assign(window, { __packs: { store: testStore, pages, redraw, drawn, family: () => layoutWindow(win()).family, textPct } });
  await draw();
  redraw(); // and again when the prices have been read
}

start().catch(fault);
