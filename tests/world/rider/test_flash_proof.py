"""Run with python3 tests/world/rider/test_flash_proof.py. No browser or stored proof.

Small synthetic PNGs exercise the actual still and motion readers in a disposable
tree. The blue-only one-byte change is invisible to a rounded luminance check.
"""
import hashlib
import json
import math
from pathlib import Path
import runpy
import shutil
import sys
import tempfile
import unittest

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
ART = 'assets-src/rider'
REPLAY = 'replays/la1-1-none-seed-0.json'
SOURCES = [REPLAY, 'config/showcase.json', 'src/data/settings.json', 'src/data/views.json',
           'src/world/rider/index.ts', 'src/world/rider/rig.json', 'src/world/rider/dev/level.ts',
           'public/assets/common/pack.json', 'public/assets/la1/pack.json',
           f'{ART}/flash-offers.json', f'{ART}/flash-offers.mjs']


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def sample(root):
    """A fixture, never a capture. Different ambient light; identical unhit rider."""
    for name in SOURCES + [f'{ART}/{s}' for s in ('flash-offers.py', 'offers-in-motion.py',
                                                'offers-in-motion.json')] + ['assets-src/mount-destrier/halt-gallop-halt.json']:
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / name, root / name)
    helper = ROOT / ART / 'flash_proof.py'
    if helper.exists():
        shutil.copyfile(helper, root / ART / helper.name)
    cuts = root / 'out/work/rider/flash-offers'
    (cuts / 'wide').mkdir(parents=True)
    pick = json.loads((root / ART / 'flash-offers.json').read_text())
    settings = json.loads((root / 'src/data/settings.json').read_text())
    pulse = json.loads((root / 'src/data/views.json').read_text())['prose']['flash_hit_pulse_s']['value']
    win = json.loads((root / 'config/showcase.json').read_text())['windows']['wide']
    hz = settings['sim_step_hz']['value']
    flash = round(hz * pulse)
    sources = {s: digest(root / s) for s in SOURCES}
    ride = dict(win, window='wide', painterSha256=sources['src/world/rider/index.ts'],
                sourceSha256=sources, browser='synthetic', drawing='software (SwiftShader)',
                replay=REPLAY, base='/public/assets/', boxL=pick['boxL'], before=pick['before'],
                after=pick['after'], pulseName='flash_hit_pulse_s', pulse=pulse,
                flashTicks=flash, hitStep=12, rows=[])
    for mode, colours in [('on', [settings['HitFlash_rgb']['value'], '#D0D0D0', '#BBBBBB']),
                          ('reduced', ['#AAAAAA', '#999999', '#888888'])]:
        for lay, colour in zip(['today', *pick['offers']], colours, strict=True):
            row = dict(flashing=mode, lay=lay, hz=hz, field="the replay's", sameData=True,
                       flashingBy='none asked' if mode == 'on' else "the scene's setFlashing", cells=[])
            ride['rows'].append(row)
            for i in range(pick['before'] + flash + pick['after']):
                offset = i - pick['before']
                lit = 0 <= offset < flash
                path = f'wide/{mode}-{lay}-{i:02d}.png'
                im = Image.new('RGB', (26, 23), colour if lit else '#242424')
                im.putpixel((0, 0), (10 * i, 5 if mode == 'on' else 0, 0))
                im.save(cuts / path)
                draw = dict(rider=dict(x=50, y=50, pxPerL=10), where=dict(x=1, y=2),
                            pose=dict(state='gallop-3', mane='mane', tail='tail', cape='cape',
                                      tailRot=0, capeRot=0, slack=0),
                            lance=dict(x=60, y=50, key='gallop-3', side=1),
                            gait=dict(speed=1, gaitFrom=0, now=10+i))
                if not lit:
                    draw['layers'] = [dict(name=n, x=44, y=40, w=10, h=8, alpha=1)
                                      for n in ('mount-destrier/horse-gallop-3', 'rider/knight')]
                    draw['maskedSha256'] = hashlib.sha256(b'synthetic masked scene').hexdigest()
                row['cells'].append(dict(step=12+offset, tick=10+i, afterHit=offset, key='gallop-3',
                                         file=path, x=37, y=32, w=26, h=23, pxPerL=10,
                                         sha256=digest(cuts / path), draw=draw))
                if not lit:
                    row['cells'][-1]['mask'] = dict(hiddenNames=1, anonymous=[])
    return ride, cuts


class FlashProof(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        root = Path(self.temp.name)
        self.ride, self.cuts = sample(root)
        self.art = root / ART
        self.rows = self.ride['rows']

    def consume(self, name, *, full=False):
        (self.cuts / 'ride-wide.json').write_text(json.dumps(self.ride))
        sys.path.insert(0, str(self.art))
        try:
            tool = runpy.run_path(str(self.art / name))
            if name == 'flash-offers.py':
                result = tool['window']('wide', *tool['colour']())
                return result if full else result[1]['rows']
            return tool['flash_part']('wide', digest(self.art.parents[1] / 'src/world/rider/index.ts'))[1]
        finally:
            sys.path.pop(0)
            sys.modules.pop('flash_proof', None)

    def reject(self, reason):
        for name in ('flash-offers.py', 'offers-in-motion.py'):
            with self.subTest(name=name), self.assertRaisesRegex(SystemExit, 'NOT PROVEN.*' + reason):
                self.consume(name)

    def test_ambient_change_does_not_change_a_rider(self):
        for name in ('flash-offers.py', 'offers-in-motion.py'):
            with self.subTest(name=name):
                self.assertEqual(len(self.consume(name)), len(self.rows))

    def zoom(self, scales):
        """Native synthetic cuts: draw a new fixture at each size, never resize input."""
        left, top, right, bottom = self.ride['boxL']
        for row in self.rows:
            for cell, scale in zip(row['cells'], scales, strict=True):
                rider = cell['draw']['rider']
                rider.update(x=953, y=585, pxPerL=scale)
                rect = [rider['x'] + left * scale, rider['y'] + top * scale,
                        (right - left) * scale, (bottom - top) * scale]
                x, y, w, h = [math.floor(n + 0.5) for n in rect]
                path = self.cuts / cell['file']
                with Image.open(path) as original:
                    im = Image.new('RGB', (w, h), original.getpixel((1, 1)))
                    im.putpixel((0, 0), original.getpixel((0, 0)))
                im.save(path)
                cell.update(x=x, y=y, w=w, h=h, pxPerL=scale, sha256=digest(path))

    def test_same_tick_zoom_not_first_tick_zoom(self):
        self.zoom([102.1228, 102.1211, 102.1194, 102.1177, 102.1161, 102.1143])
        _, entry, sheets = self.consume('flash-offers.py', full=True)
        self.assertIsNone(entry['pxPerL'])
        self.assertIsNone(entry['cell'])
        for row, recorded in zip(self.rows, entry['rows'], strict=True):
            self.assertEqual([c['w'] for c in recorded['cells']], [266] * 5 + [265])
            for source, cell in zip(row['cells'], recorded['cells'], strict=True):
                for key in ('tick', 'x', 'y', 'w', 'h', 'pxPerL', 'sha256', 'draw'):
                    self.assertEqual(cell[key], source[key])
            self.assertIsNone(recorded['cells'][-1]['pxFromStepBefore'])
        self.assertEqual([percent for _, _, percent in sheets], [100, 200])
        # Find the first last-step marker (on/today), then compare its
        # full native rectangle before JPEG without relying on typography.
        sheet = sheets[0][0]
        last = self.rows[0]['cells'][-1]
        with Image.open(self.cuts / last['file']) as native:
            marker = bytes(native.getpixel((0, 0)))
            offset = sheet.tobytes().index(marker)
            self.assertEqual(offset % 3, 0)
            y, x = divmod(offset // 3, sheet.width)
            self.assertEqual(sheet.crop((x, y, x + native.width, y + native.height)).tobytes(), native.tobytes())
            self.assertNotEqual(sheet.getpixel((x + native.width, y)), native.getpixel((native.width - 1, 0)))
        # The six-step mean is undefined on different pixel grids. No padding or resizing.
        with self.assertRaisesRegex(SystemExit, 'NOT PROVEN.*native sizes'):
            self.consume('offers-in-motion.py')

    def test_matching_zoom_with_constant_raster_for_both_readers(self):
        self.zoom([10 + i / 1000 for i in range(6)])
        for name in ('flash-offers.py', 'offers-in-motion.py'):
            with self.subTest(name=name):
                self.assertEqual(len(self.consume(name)), 6)

    def test_final_tick_must_match_even_if_rounding_hides_zoom(self):
        cell = self.rows[-1]['cells'][-1]
        cell['pxPerL'] = cell['draw']['rider']['pxPerL'] = 10.001
        self.reject('alignment')
        cell['pxPerL'] = cell['draw']['rider']['pxPerL'] = 10
        for key in ('w', 'h', 'x', 'y', 'tick'):
            cell[key] += 1
            self.reject('alignment')
            cell[key] -= 1
        cell['draw']['rider']['x'] += 0.1
        self.reject('draw')

    def test_one_blue_unit_in_reduced_offer(self):
        for pos in (0, -1):
            c = self.rows[4]['cells'][pos]
            path = self.cuts / c['file']
            original = path.read_bytes()
            with Image.open(path) as im:
                im.putpixel((1, 1), (36, 36, 37))
                im.save(path)
            c['sha256'] = digest(path)
            self.reject('outside flash')
            path.write_bytes(original)
            c['sha256'] = digest(path)

    def test_draw_mismatch_or_missing_control(self):
        cell = self.rows[3]['cells'][0]
        cell['draw']['pose']['capeRot'] = 1
        self.reject('draw')
        cell['draw']['pose']['capeRot'] = 0
        cell['draw']['layers'][1]['alpha'] = 0.5
        self.reject('draw')
        cell['draw']['layers'][1]['alpha'] = 1
        cell['draw']['maskedSha256'] = '0' * 64
        self.reject('draw')
        del cell['draw']['maskedSha256']
        self.reject('draw')
        del cell['draw']
        self.reject('draw')

    def test_missing_row(self):
        self.rows.pop()
        self.reject('rows')

    def test_other_field_and_unverified_data(self):
        row = self.rows[3]
        original = row['field']
        row['field'] = 'another camera'
        self.reject('alignment')
        row['field'] = original
        row['sameData'] = False
        self.reject('alignment')

    def test_bad_pulse_and_box(self):
        self.ride['flashTicks'] += 1
        self.reject('alignment')
        self.ride['flashTicks'] -= 1
        self.ride['boxL'][0] -= 1
        self.reject('alignment')

    def test_identical_rows_cannot_omit_the_mask(self):
        for row in self.rows:
            del row['cells'][-1]['mask']
        self.reject('masked draw')

    def test_adjacent_frames_count_one_blue_unit(self):
        # Before/after comparisons also check PNG hashes. Here there is no hash
        # comparison to rescue a rounded-away change between successive steps.
        for row in self.rows:
            prev, last = row['cells'][-2:]
            with Image.open(self.cuts / prev['file']) as im:
                im.putpixel((1, 1), (36, 36, 37))
                im.save(self.cuts / last['file'])
            last['sha256'] = digest(self.cuts / last['file'])
        for row in self.consume('flash-offers.py'):
            self.assertEqual(row['cells'][-1]['pxFromStepBefore'], 1)
        self.assertEqual(len(self.consume('offers-in-motion.py')), len(self.rows))

    def test_cut_or_source_substitution(self):
        cell = self.rows[2]['cells'][2]
        sha = cell['sha256']
        cell['sha256'] = '0' * 64
        self.reject('PNG')
        cell['sha256'] = sha
        self.ride['sourceSha256'][REPLAY] = '0' * 64
        self.reject('source')

    def test_alignment(self):
        cell = self.rows[5]['cells'][2]
        for key in ('step', 'tick', 'x', 'pxPerL'):
            cell[key] += 1
            self.reject('alignment')
            cell[key] -= 1

    def test_offers_collide_on_one_lit_step(self):
        a, b = (self.rows[i]['cells'][2] for i in (4, 5))
        shutil.copyfile(self.cuts / a['file'], self.cuts / b['file'])
        b['sha256'] = a['sha256']
        self.reject('lit')


if __name__ == '__main__':
    unittest.main()
