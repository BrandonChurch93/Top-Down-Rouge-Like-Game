#!/usr/bin/env python3
"""SCRATCH, FOR A SHEET (nothing built, NO TAKE): copies of the game's pack under out/work/soft_line/, each with ONE frame changed: the
Censer's curls with a softer line (soft_line_cut.py). The game's pack (public/assets/) is read and NEVER written; the copies are committed
nowhere. The built game then draws a copy through the still tool's own door (--packed).

    python3 assets-src/fx-censer/soft_line_packs.py

A copy holds hard links to every folder of the pack but `common`, which is written new (its sheet with the one frame laid in, its pack.json
with the sheet's bytes and sha256 said anew). The frame is brought to the pack's own size by the packer's own hands (soft_line_frame.mjs).
PROVED before a copy is written, and the script stops where one fails:
  (1) the cut's inked piece (pieces/curls-inked.png; it was pieces/curls.png when the sheet was made) is the piece the pack was made from
      (its sha256 against the pack's `sources`);
  (2) TODAY's piece laid by this hand IS the pack's own frame, pixel for pixel, all four channels;
  (3) each copy's sheet, read back from its file, is the game's sheet outside the frame's rectangle, pixel for pixel, and inside it the frame laid.
"""
import hashlib, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PACK = os.path.join(ROOT, 'public', 'assets')
WORK = os.path.join(ROOT, 'out', 'work', 'soft_line')
FRAME = 'fx-censer/curls'
PIECE = 'assets-src/fx-censer/pieces/curls-inked.png'   # the cut's own inked piece (it was pieces/curls.png when the sheet was made)
SOURCE = 'assets-src/fx-censer/pieces/curls.png'        # the name the pack knows its source by


def die(msg):
    print(f'soft line packs: STOPPED: {msg}', file=sys.stderr)
    sys.exit(1)


def main():
    said = json.load(open(os.path.join(WORK, 'soft-line.json')))
    pack = json.load(open(os.path.join(PACK, 'common', 'pack.json')))
    piece = os.path.join(ROOT, PIECE)
    if hashlib.sha256(open(piece, 'rb').read()).hexdigest() != pack['sources'][SOURCE]:
        die('the inked piece is not the piece the pack was made from (A RECORD OF DEC 8: once the pack is laid from the piece with the softer line this stops here, as it should)')
    f = pack['frames'][FRAME]
    sheet_row = pack['sheets'][f['sheet']]
    sheet_path = os.path.join(PACK, 'common', sheet_row['file'])
    before = hashlib.sha256(open(sheet_path, 'rb').read()).hexdigest()
    sheet = np.array(Image.open(sheet_path).convert('RGBA'))
    x, y, w, h = f['x'], f['y'], f['w'], f['h']
    out = {'frame': FRAME, 'rect': [x, y, w, h], 'sheet': sheet_row['file'], 'copies': []}
    for line in said['lines']:
        tag = f"{round(line['line'] * 100):03d}"
        frame_png = os.path.join(WORK, f'frame-line{tag}.png')
        r = subprocess.run(['node', os.path.join(HERE, 'soft_line_frame.mjs'), piece, os.path.join(WORK, line['file']), str(w), str(h), frame_png],
                           capture_output=True, text=True)
        if r.returncode != 0:
            die(r.stderr)
        fr = np.array(Image.open(frame_png).convert('RGBA'))
        if fr.shape[:2] != (h, w):
            die(f'the frame of line {tag} is {fr.shape[1]}x{fr.shape[0]}, {w}x{h} wanted')
        own = sheet[y:y + h, x:x + w]
        off = int((fr != own).any(axis=2).sum())
        if line['line'] >= 1:
            if off:
                die(f"today's piece laid by this hand differs from the pack's own frame in {off} px")
            out['todaysByThisHandIsThePacksFramePxForPx'] = True
            out['copies'].append({'line': line['line'], 'pack': 'public/assets (the game\'s own, no copy)'})
            continue
        if not off:
            die(f'the frame of line {tag} equals today\'s')
        dst = os.path.join(WORK, f'pack-line{tag}')
        shutil.rmtree(dst, ignore_errors=True)
        os.makedirs(os.path.join(dst, 'common'))
        for name in sorted(os.listdir(PACK)):
            if name == 'common':
                continue
            src = os.path.join(PACK, name)
            if os.path.isdir(src):
                shutil.copytree(src, os.path.join(dst, name), copy_function=os.link)
            else:
                os.link(src, os.path.join(dst, name))
        new = sheet.copy()
        new[y:y + h, x:x + w] = fr
        new_path = os.path.join(dst, 'common', sheet_row['file'])
        Image.fromarray(new, 'RGBA').save(new_path, 'WEBP', lossless=True, exact=True, quality=100, method=4)
        back = np.array(Image.open(new_path).convert('RGBA'))
        if (back != new).any():
            die(f'line {tag}: the sheet read back from its file is not the sheet laid')
        outside = np.ones(sheet.shape[:2], bool)
        outside[y:y + h, x:x + w] = False
        if (back[outside] != sheet[outside]).any():
            die(f'line {tag}: the sheet differs from the game\'s outside the frame')
        copy = json.loads(json.dumps(pack))
        raw = open(new_path, 'rb').read()
        copy['sheets'][f['sheet']]['bytes'] = len(raw)
        copy['sheets'][f['sheet']]['sha256'] = hashlib.sha256(raw).hexdigest()
        json.dump(copy, open(os.path.join(dst, 'common', 'pack.json'), 'w'))
        for name in sorted(os.listdir(os.path.join(PACK, 'common'))):
            if name not in (sheet_row['file'], 'pack.json'):
                os.link(os.path.join(PACK, 'common', name), os.path.join(dst, 'common', name))
        out['copies'].append({'line': line['line'], 'pack': os.path.relpath(dst, ROOT), 'framePxThatDifferFromTodays': off,
                              'sheetOutsideTheFramePxForPx': True, 'sheetBytes': len(raw)})
        print(f'line {tag}: {off} px of the frame differ from today\'s; the sheet outside it is the game\'s; {len(raw)} B')
    if hashlib.sha256(open(sheet_path, 'rb').read()).hexdigest() != before:
        die('THE GAME\'S OWN PACK WAS WRITTEN: stop and say it')
    json.dump(out, open(os.path.join(WORK, 'soft-line-packs.json'), 'w'), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != 'copies'}))


main()
