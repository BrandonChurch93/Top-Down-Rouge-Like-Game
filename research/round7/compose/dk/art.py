"""dk.art: painted art for a layout, by the id in art/art_index.json (owner: /root/art_indexer).

    from dk import art
    art.path('greatsword')        -> 'art/cache/greatsword.webp' (cut out of the repo by art/artlib.py the first time)
    art.field(S)                  -> the stand-in field for a run screen on that shape
    art.info('greatsword')        -> the index entry (status, note, name, tile)

The repo's pictures are not on disk (sparse checkout); artlib reads them from git and writes a small WebP here.
Nothing is copied into the repo and no PNG is written. An id that is not in the index stops with a KeyError.
"""
import os, sys
from . import shapes

_ART = os.path.join(shapes.ROOT, 'art')


def _lib():
    if _ART not in sys.path: sys.path.insert(0, _ART)
    import artlib
    return artlib


def info(pid):
    ix = _lib().index()
    if pid not in ix: raise KeyError(f'no art "{pid}" in art/art_index.json')
    return ix[pid]


def path(pid, max_px=640, *, S=None, box=None):
    """The path a layout gives as `picture`. The cache keeps 640 px on the long side: 213 pt at 3 px per pt.
    For art drawn larger than that (a preview, a backdrop) give the shape and the box it is drawn in:
        art.path('armour_tourney_champion', S=S, box=preview)
    and the cache keeps enough pixels for that box (1280 or 2560), up to what the source has (RULINGS-5 L14: no
    picture is drawn above its own pixels where the source has them). max_px sets the long side by hand."""
    info(pid)
    if S is not None and box is not None:
        need = max(box.w, box.h) * S.k
        max_px = next((v for v in (640, 1280, 2560) if v >= need - 0.5), 2560)
    rel = os.path.join('art', 'cache', f'{pid}.webp') if max_px == 640 else os.path.join('art', 'cache', f'{pid}_{max_px}.webp')
    out = os.path.join(shapes.ROOT, rel)
    if not os.path.exists(out):
        from PIL import Image
        im = _lib().piece(pid)
        if max(im.size) <= 640 and max_px > 640: return path(pid)          # the source has no more: one file
        if max(im.size) > max_px: im.thumbnail((max_px, max_px), Image.LANCZOS)
        os.makedirs(os.path.dirname(out), exist_ok=True); im.save(out, quality=88, method=4)
    return rel


def field(S):
    """The stand-in field under a run's panels (its own HUD is painted in; see the index note)."""
    return f'art/field_{S.name}.jpg'
