// npm run caps: the graphics limits of the browser in use.
//   --gpu   ask the graphics card, not software drawing
import { mkdirSync, writeFileSync } from 'node:fs';
import { args, at, mt } from './lib.mjs';
import { launch, record } from './browser.mjs';

const a = args();
try {
  const { browser, found, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
  try {
    const context = await browser.newContext({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const caps = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2');
      const out = { webgl2: Boolean(gl), webgl1: Boolean(document.createElement('canvas').getContext('webgl')), webgpu: 'gpu' in navigator, devicePixelRatio: window.devicePixelRatio, srgb: window.matchMedia('(color-gamut: srgb)').matches, p3: window.matchMedia('(color-gamut: p3)').matches };
      if (!gl) return out;
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const p = (name) => gl.getParameter(gl[name]);
      return {
        ...out,
        version: p('VERSION'), shadingLanguage: p('SHADING_LANGUAGE_VERSION'),
        vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : p('VENDOR'),
        renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : p('RENDERER'),
        MAX_TEXTURE_SIZE: p('MAX_TEXTURE_SIZE'), MAX_RENDERBUFFER_SIZE: p('MAX_RENDERBUFFER_SIZE'),
        MAX_VIEWPORT_DIMS: Array.from(p('MAX_VIEWPORT_DIMS')), MAX_3D_TEXTURE_SIZE: p('MAX_3D_TEXTURE_SIZE'),
        MAX_ARRAY_TEXTURE_LAYERS: p('MAX_ARRAY_TEXTURE_LAYERS'), MAX_CUBE_MAP_TEXTURE_SIZE: p('MAX_CUBE_MAP_TEXTURE_SIZE'),
        MAX_TEXTURE_IMAGE_UNITS: p('MAX_TEXTURE_IMAGE_UNITS'), MAX_COMBINED_TEXTURE_IMAGE_UNITS: p('MAX_COMBINED_TEXTURE_IMAGE_UNITS'),
        MAX_VERTEX_ATTRIBS: p('MAX_VERTEX_ATTRIBS'), MAX_VERTEX_UNIFORM_VECTORS: p('MAX_VERTEX_UNIFORM_VECTORS'),
        MAX_FRAGMENT_UNIFORM_VECTORS: p('MAX_FRAGMENT_UNIFORM_VECTORS'), MAX_VARYING_VECTORS: p('MAX_VARYING_VECTORS'),
        MAX_SAMPLES: p('MAX_SAMPLES'), MAX_DRAW_BUFFERS: p('MAX_DRAW_BUFFERS'), MAX_COLOR_ATTACHMENTS: p('MAX_COLOR_ATTACHMENTS'),
        MAX_UNIFORM_BUFFER_BINDINGS: p('MAX_UNIFORM_BUFFER_BINDINGS'), MAX_ELEMENT_INDEX: p('MAX_ELEMENT_INDEX'),
        ALIASED_POINT_SIZE_RANGE: Array.from(p('ALIASED_POINT_SIZE_RANGE')),
        antialias: gl.getContextAttributes().antialias,
        extensions: gl.getSupportedExtensions(),
      };
    });
    await context.close();
    const { extensions = [], ...plain } = caps;
    console.log(`caps: browser ${version} (${found.path}, found in ${found.from})`);
    console.log(`caps: drawing in ${drawing}`);
    for (const [k, v] of Object.entries(plain)) console.log(`caps: ${k}: ${Array.isArray(v) ? v.join(' x ') : v}`);
    console.log(`caps: extensions (${extensions.length}): ${extensions.join(' ')}`);
    mkdirSync(at('out/work/caps'), { recursive: true });
    writeFileSync(at('out/work/caps/caps.json'), JSON.stringify(record({ made: mt(), browser: version, browserPath: found.path, drawing, caps }), null, 2) + '\n');
    console.log('caps: kept in out/work/caps/caps.json');
    if (!caps.webgl2) { console.error('caps: FAIL. This browser gives no WebGL 2 context.'); process.exitCode = 1; }
  } finally {
    await browser.close();
  }
} catch (e) {
  console.error(`caps: ${e.message ?? e}`);
  process.exit(1);
}
