// THE PARTS OF THE OUTRIDER'S RIBBON, PENNANT AND SNAP, AS THE PAINTER LAYS THEM (the keeper's row O3222).
//   node assets-src/fx-outrider/parts.mjs            writes out/work/fx-outrider/parts.json (never committed)
//   python3 assets-src/fx-outrider/sheet.py          draws the sheet of it into assets-src/fx-outrider/proof/
// What it is: the painter of src/world/effects/outrider.ts called with items of this script's own making, its
// calls to the sink written down. NO PAGE, NO BROWSER, NO RUN OF THE RULES: the game lays neither item yet (the
// laying is the scene's builder's), so this is the painter's paint alone on a flat ground, at each window's
// pixels a length unit. The source is loaded by the pinned Vite, with no build. Every number of the game is read
// by name from src/data; the places of the two bodies in a cell are this script's own.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { at, config, ROOT } from '../../tools/lib.mjs';

const server = await createServer({ root: ROOT, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
try {
  const fx = await server.ssrLoadModule('/src/world/effects/outrider.ts');
  const data = await server.ssrLoadModule('/src/data/index.ts');
  const win = await server.ssrLoadModule('/src/core/window.ts');
  const lands = await server.ssrLoadModule('/src/scenes/level/lands.ts');
  const plan = await server.ssrLoadModule('/src/world/bodies/plan.ts');
  const rings = await server.ssrLoadModule('/src/world/effects/rings.ts');
  const n = data.settingNumber;
  const rule = { areaL2: n('view_area_L2'), minAspect: n('view_min_aspect'), maxAspect: n('view_max_aspect') };
  // the card's own span at arrival (LA4 l.151 "entry marks ... left and right of Khan"), by name; the bodies' radii by name
  const side = n('sandkhan.fork_side_L'), rider = n('enemy_light_body_radius_L'), khan = n('enemy_boss_body_radius_L');
  const LAND = 4;
  const ground = lands.planGround(lands.landCodeOf(LAND)).colour;
  const lay = (painter, item) => {
    const parts = [];
    painter(Object.freeze({ id: 9, angle: 0, flags: 0, ...item }), { now: 0, add: (shape, x, y, sx, sy, rot, colour, alpha) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); }, picture: () => { throw new Error('a picture was asked'); } });
    return parts;
  };
  // a cell: the standard's foot to the right and a little up the screen, the Outrider the card's span away
  const cell = { wL: side + 2.2, hL: 3.2 };
  const foot = { x2: cell.wL - 1.1, y2: 1.75 };
  const body = { x: foot.x2 - side, y: 2.45, size: rider };
  const moments = [
    { what: 'it sags (t 0)', look: fx.RIBBON_LOOK, item: { ...body, ...foot, t: 0 } },
    { what: 'half settled (t 0.5)', look: fx.RIBBON_LOOK, item: { ...body, ...foot, t: 0.5 } },
    { what: 'taut (t 1)', look: fx.RIBBON_LOOK, item: { ...body, ...foot, t: 1 } },
    { what: 'near: the Outrider has run in', look: fx.RIBBON_LOOK, item: { ...body, x: foot.x2 - side * 0.35, y: 2.6, ...foot, t: 0 } },
    { what: 'the snap, begun (t 0.1)', look: fx.SNAP_LOOK, item: { ...body, ...foot, t: 0.1 } },
    { what: 'the snap, half (t 0.5)', look: fx.SNAP_LOOK, item: { ...body, ...foot, t: 0.5 } },
    { what: 'the snap, late (t 0.85)', look: fx.SNAP_LOOK, item: { ...body, ...foot, t: 0.85 } },
    { what: 'the snap under Reduce Motion (t 0.5)', look: fx.SNAP_LOOK, item: { ...body, ...foot, t: 0.5, flags: rings.REDUCE_MOTION } },
  ];
  const ribbon = fx.outriderRibbon(), snap = fx.outriderSnap();
  const cfg = config();
  const windows = Object.keys(cfg.windows).filter((k) => cfg.windows[k] && typeof cfg.windows[k] === 'object').map((k) => {
    const w = cfg.windows[k];
    return { key: k, name: w.name, width: w.width, height: w.height, pxPerL: win.visibleArea(w.width, w.height, rule).pxPerL };
  });
  const out = {
    what: 'the calls of src/world/effects/outrider.ts to its sink, for items of this script; no page, no rules run',
    facts: fx.outriderFacts(), snapLifeS: fx.outriderSnapS(), ground, dark: plan.edgeAndShadow().darkRgb,
    riderRadiusL: rider, khanRadiusL: khan, sideL: side, cell, windows,
    cells: moments.map((m) => ({ what: m.what, look: m.look, item: m.item, ties: fx.outriderTies(m.item), parts: lay(m.look === fx.RIBBON_LOOK ? ribbon : snap, m.item) })),
  };
  mkdirSync(at('out/work/fx-outrider'), { recursive: true });
  writeFileSync(at('out/work/fx-outrider/parts.json'), JSON.stringify(out, null, 1));
  console.log(`fx-outrider parts: ${out.cells.length} cells, ${out.cells.reduce((s, c) => s + c.parts.length, 0)} parts, ${windows.length} windows -> out/work/fx-outrider/parts.json`);
} finally {
  await server.close();
}
