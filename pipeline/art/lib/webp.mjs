// Lossless WebP through Pillow (libwebp), which the build machine holds for the data's tests
// (kit/PROGRESS.md, Pinned versions: "Python 3.14.8 with Pillow and NumPy"). The pixels are handed over raw
// and read back from the written file by the same call: the file is kept only when every pixel that shows
// is the same, so "lossless" is checked on every sheet and never taken on trust.
import { spawnSync } from 'node:child_process';

const SCRIPT = `
import sys, io
from PIL import Image, features
w, h = int(sys.argv[1]), int(sys.argv[2])
raw = sys.stdin.buffer.read()
im = Image.frombytes('RGBA', (w, h), raw)
buf = io.BytesIO()
# method 4 at effort 75: MEASURED (PACK.md) 2 percent larger than the slowest search (method 6, effort 100)
# for a fifteenth of its time. exact: the colour under a clear pixel is kept as given (the pack has set it
# to 0), so the file depends on the pixels alone.
im.save(buf, 'WEBP', lossless=True, quality=75, method=4, exact=True)
back = Image.open(io.BytesIO(buf.getvalue())).convert('RGBA')
if back.size != im.size or back.tobytes() != raw:
    sys.stderr.write('the WebP read back differs from the pixels given')
    sys.exit(3)
sys.stdout.buffer.write(buf.getvalue())
`;

let found = null;

/** Whether python3 with a Pillow that writes WebP is on this machine, and its versions. */
export function webpEncoder() {
  if (found) return found;
  const r = spawnSync('python3', ['-c', "import PIL, sys\nfrom PIL import features\nprint(PIL.__version__, features.version('webp'), features.check('webp'), sys.version.split()[0])"], { encoding: 'utf8' });
  if (r.status !== 0) return (found = { ok: false, why: 'python3 with Pillow is not on this machine' });
  const [pillow, libwebp, ok, python] = r.stdout.trim().split(' ');
  found = ok === 'True' ? { ok: true, pillow, libwebp, python } : { ok: false, why: `Pillow ${pillow} was built without WebP` };
  return found;
}

/** `{ width, height, data }` (RGBA, 8 bit) to the bytes of a lossless WebP file, checked by reading it back. */
export function encodeWebp(img) {
  const enc = webpEncoder();
  if (!enc.ok) throw new Error(`no WebP writer: ${enc.why}`);
  const r = spawnSync('python3', ['-c', SCRIPT, String(img.width), String(img.height)], { input: Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`the WebP writer failed: ${String(r.stderr).trim() || `exit ${r.status}`}`);
  return r.stdout;
}

const LOSSY = `
import sys, io
from PIL import Image
w, h, q, m = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
im = Image.frombytes('RGBA', (w, h), sys.stdin.buffer.read()).convert('RGB')
buf = io.BytesIO()
im.save(buf, 'WEBP', quality=q, method=m)
sys.stdout.buffer.write(buf.getvalue())
`;

/** The writer's method for an opaque lossy file: its slowest and smallest (libwebp, 0 to 6). */
const LOSSY_METHOD = 6;

/**
 * An opaque picture as a lossy WebP of a quality from 1 to 100: for a floor whose bytes rule (PACK.md, the
 * measure: 4.2 times smaller than lossless at 90, the colour off by 5 of 255 in the mean). Never for a frame
 * with alpha: the measure shows the colour at an edge washed out.
 */
export function encodeWebpLossy(img, quality) {
  const enc = webpEncoder();
  if (!enc.ok) throw new Error(`no WebP writer: ${enc.why}`);
  const r = spawnSync('python3', ['-c', LOSSY, String(img.width), String(img.height), String(quality), String(LOSSY_METHOD)], { input: Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`the WebP writer failed: ${String(r.stderr).trim() || `exit ${r.status}`}`);
  return r.stdout;
}

const LOSSY_ALPHA = `
import sys, io
from PIL import Image
w, h, q, m = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
raw = sys.stdin.buffer.read()
im = Image.frombytes('RGBA', (w, h), raw)
buf = io.BytesIO()
im.save(buf, 'WEBP', quality=q, method=m, alpha_quality=100)
back = Image.open(io.BytesIO(buf.getvalue())).convert('RGBA')
if back.size != im.size or back.getchannel('A').tobytes() != im.getchannel('A').tobytes():
    sys.stderr.write('the alpha of the WebP read back differs from the alpha given')
    sys.exit(3)
sys.stdout.buffer.write(buf.getvalue())
`;

/**
 * A picture with a clear ground as a lossy WebP of a quality from 1 to 100 and the writer's method (0 to 6;
 * 6 is some fifty times slower than 4 for a hundredth less, MEASURED), the alpha kept whole (checked by
 * reading the file back: every alpha is the one given). For a single picture a screen places, where the
 * planning's own cache was written so (research/round7/compose/art/artlib.py); never for a frame of a sheet.
 */
export function encodeWebpAlpha(img, quality, method) {
  const enc = webpEncoder();
  if (!enc.ok) throw new Error(`no WebP writer: ${enc.why}`);
  const r = spawnSync('python3', ['-c', LOSSY_ALPHA, String(img.width), String(img.height), String(quality), String(method)], { input: Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength), maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`the WebP writer failed: ${String(r.stderr).trim() || `exit ${r.status}`}`);
  return r.stdout;
}

const READ = `
import sys, io
from PIL import Image
im = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGBA')
sys.stdout.buffer.write(('%d %d\\n' % im.size).encode())
sys.stdout.buffer.write(im.tobytes())
`;

/**
 * The bytes of a WebP file to `{ width, height, data }` (RGBA, 8 bit), through the same Pillow that writes
 * them: for a test that holds the pixels of a sheet as it ships (tests/world/sheets/status-marks.test.ts).
 */
export function decodeWebp(bytes) {
  const enc = webpEncoder();
  if (!enc.ok) throw new Error(`no WebP reader: ${enc.why}`);
  const r = spawnSync('python3', ['-c', READ], { input: bytes, maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`the WebP reader failed: ${String(r.stderr).trim() || `exit ${r.status}`}`);
  const end = r.stdout.indexOf(10);
  const [width, height] = r.stdout.subarray(0, end).toString().split(' ').map(Number);
  const data = new Uint8Array(r.stdout.subarray(end + 1));
  if (data.length !== width * height * 4) throw new Error('the WebP reader gave a picture of another size than it said');
  return { width, height, data };
}
