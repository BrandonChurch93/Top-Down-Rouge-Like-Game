"""Run with python3 -IB pipeline/compose/tests/test_local_stage.py. No composer or images needed."""
from contextlib import chdir, redirect_stdout
from io import StringIO
import os
from pathlib import Path
import sys
import tempfile
from types import SimpleNamespace as Stub
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import hand_names, lay, panel_rules
sys.path.pop(0)


class LocalStage(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)
        self.repo = self.tmp / 'checkout'
        self.tool = self.repo / lay.PLANNING
        self.enterContext(patch.object(sys, 'path', sys.path.copy()))
        for module in (lay, hand_names, panel_rules):
            self.enterContext(patch.object(module, 'REPO', str(self.repo)))

    def test_checkout_wins_before_any_probe(self):
        old = self.tmp / 'old'
        roots = tuple(str(old / str(i)) + '/' for i in range(len(lay.ROOTS)))
        (Path(roots[0]) / '.git').mkdir(parents=True)
        for root in roots:
            (Path(root) / 'references').mkdir(parents=True)
            (Path(root) / 'references/icon').touch()
        (self.tool / 'art/cache').mkdir(parents=True)
        (self.tool / 'art/cache/sample.webp').touch()
        (self.tool / 'kit').mkdir(parents=True)
        (self.tool / 'kit/kit_parts.json').touch()
        cache = self.tmp / 'cache'

        def opened(fp, *args, **kwargs):
            if fp == str(self.repo / 'missing'):
                raise FileNotFoundError(fp)
            return fp

        image = Stub(open=opened)
        pieces = []
        lib = Stub(REPO=roots[0].rstrip('/'))
        lib.piece = lambda pid: pieces.append((lib.REPO, pid)) or Stub(size=(1, 1), save=lambda *a, **k: None)
        art = Stub(info=lambda pid: None)
        dk = Stub(shapes=Stub(ROOT=str(self.tool)), el=Stub(), art=art)
        self.enterContext(patch.dict(sys.modules, PIL=Stub(Image=image), artlib=lib, dk=dk))
        self.enterContext(patch.multiple(lay, KIT_AT=roots[0], ROOTS=roots))
        probes = []
        stat = os.stat

        def record(path, *args, **kwargs):
            if str(path).startswith(str(old)):
                probes.append(str(path))
            return stat(path, *args, **kwargs)

        with chdir(self.tool), patch.object(os, 'stat', record):
            lay._stage(str(self.tool), str(cache))
            self.assertEqual(art.path('sample'), 'art/cache/sample.webp')
            with self.subTest(piece=True):
                self.assertEqual(pieces, [(str(self.repo), 'sample')])
            for root in roots:
                with self.subTest(root=root):
                    self.assertEqual(image.open(root + 'references/icon'), str(self.repo / 'references/icon'))
            aliases = ('art/cache/', str(self.tool / 'art/cache') + '/')
            for prefix in aliases:
                with self.subTest(prefix=prefix):
                    self.assertEqual(image.open(prefix + 'sample.webp'), str(cache / 'sample.webp'))
            for folder in (self.repo, cache):
                (folder / 'link').symlink_to(self.tmp, target_is_directory=True)
            for prefix in roots + aliases:
                for suffix in ('../outside', '/outside', 'dir/../../outside', 'link/outside'):
                    with self.subTest(prefix=prefix, suffix=suffix), self.assertRaises(ValueError):
                        image.open(prefix + suffix)
                near = prefix.rstrip('/') + '-other/icon'
                self.assertEqual(image.open(near), near)
            for fp in (object(), Path('elsewhere'), b'plain', 'icon'):
                self.assertIs(image.open(fp), fp)
            self.assertEqual(image.open(Path(roots[1]) / 'icon'), str(self.repo / 'icon'))
            with self.assertRaises(FileNotFoundError):
                image.open(roots[2] + 'missing')
            self.assertEqual(probes, [])

    def test_check_cache_is_private_even_on_failure(self):
        seen = []

        def stop(tool, cache):
            self.assertEqual(Path(tool), self.tool)
            path = Path(cache)
            self.assertEqual(path.parent, self.tmp)
            self.assertTrue(path.is_dir())
            self.assertNotIn(path, seen)
            seen.append(path)
            raise OSError('fixture read failed')

        with patch.dict(os.environ, TMPDIR=str(self.tmp)), patch.object(lay, '_stage', stop):
            for maker in (hand_names, panel_rules):
                with self.subTest(maker=maker.__name__), self.assertRaisesRegex(OSError, 'fixture read failed'):
                    maker.main(['--check'])
                for path in seen:
                    self.assertFalse(path.exists())

    def test_generation_defaults_and_exact_check(self):
        def stop(tool, cache):
            self.assertEqual(cache, '/tmp/dk-compose-cache/real')
            raise OSError('generation intercepted')

        def table(cache=None):
            if cache is not None:
                self.assertEqual(Path(cache).parent, self.tmp)
                self.assertTrue(Path(cache).is_dir())
            return {'sample': 'é'}

        with patch.dict(os.environ, TMPDIR=str(self.tmp)), patch.object(sys, 'argv', ['maker']), redirect_stdout(StringIO()):
            for maker in (hand_names, panel_rules):
                out = self.tmp / maker.__name__
                with self.subTest(maker=maker.__name__), patch.object(maker, 'OUT', str(out)):
                    with patch.object(lay, '_stage', stop), self.assertRaisesRegex(OSError, 'generation intercepted'):
                        maker.main()
                    with patch.object(maker, 'table', table):
                        self.assertEqual(maker.main(['--check']), 1)
                        self.assertFalse(out.exists())
                        self.assertEqual(maker.main(), 0)
                        self.assertEqual(out.read_bytes(), '{\n "sample": "é"\n}\n'.encode())
                        self.assertEqual(maker.main(['--check']), 0)
                        changed = out.read_bytes().rstrip()
                        out.write_bytes(changed)
                        self.assertEqual(maker.main(['--check']), 1)
                        self.assertEqual(out.read_bytes(), changed)


if __name__ == '__main__':
    unittest.main()
