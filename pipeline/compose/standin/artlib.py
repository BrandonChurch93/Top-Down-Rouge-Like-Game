"""A STAND-IN for the art indexer's artlib (research/round7/compose/art/ is in no tree of main). NOT APPROVED.
Written by screens_helper_2; it stands in pipeline/compose/standin/ and is put before the composer by
pipeline/compose/lay.py. It knows no picture: index() answers the ids of standin_index.json, and piece() gives
an empty picture of the id's stated size. A size that is null where a layout reads the picture's shape stops the
layout rather than guess. Every use is proven by rebuilding the planning's composed files of main byte-equal
(lay.py --prove) before a new file is taken from it."""
import json, os
_H = os.path.dirname(os.path.abspath(__file__))
_IX = None


def index():
    global _IX
    if _IX is None: _IX = json.load(open(os.path.join(_H, 'standin_index.json'), encoding='utf-8'))
    return _IX


def piece(pid):
    from PIL import Image
    e = index()[pid]; sz = e.get('size') or [e.get('long', 640)] * 2
    if e.get('long'): k = e['long'] / max(sz); sz = [max(1, round(sz[0] * k)), max(1, round(sz[1] * k))]      # the long side the composed files of main prove (which cache path they name)
    return Image.new('RGBA', (int(sz[0]), int(sz[1])), (0, 0, 0, 0))
