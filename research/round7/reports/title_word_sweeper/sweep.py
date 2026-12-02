#!/usr/bin/env python3
"""Title word sweeper. Reads pictures from git objects (no checkout), OCRs them
with several preparations, joins the words, flags wrong title words.
Usage: sweep.py controls | run <set> | sheets <set>
"""
import sys, os, io, re, csv, subprocess, json
os.environ['OMP_THREAD_LIMIT'] = '1'  # one thread per tesseract; we run several at once
from concurrent.futures import ThreadPoolExecutor
import numpy as np, cv2, pytesseract
from PIL import Image

REPO = '/home/user/workspace/tdr_r6'
OUT = '/home/user/workspace/dk_decisions/round7/title_word_sweeper'

def git_bytes(path):
    return subprocess.run(['git', '-C', REPO, 'show', 'origin/main:' + path],
                          capture_output=True, check=True).stdout

def ls(folder):
    o = subprocess.run(['git', '-C', REPO, 'ls-tree', '-r', '--name-only', 'origin/main', folder],
                       capture_output=True, check=True, text=True).stdout
    return [l for l in o.splitlines() if l]

def load(path):
    im = Image.open(io.BytesIO(git_bytes(path))).convert('RGB')
    return np.array(im)[:, :, ::-1].copy()  # BGR

def preps(bgr):
    """Yield (name, image, psm) preparations."""
    h, w = bgr.shape[:2]
    # normalise: landscape -> 1000 px wide, portrait -> 1300 px tall.
    # (full size made tesseract --psm 11 take minutes per picture on the textured iron)
    s = (1000.0 / w) if w >= h else (1300.0 / h)
    bgr = cv2.resize(bgr, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    grey = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    inv = 255 - grey
    yield 'grey11', grey, 11
    yield 'inv11', inv, 11
    big = cv2.resize(inv, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    yield 'inv2x11', big, 11
    # gold mask: hue 10-35 (OpenCV 0-179), fair saturation, bright
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    gold = cv2.inRange(hsv, (8, 60, 110), (38, 255, 255))
    goldimg = 255 - gold
    yield 'gold11', goldimg, 11
    yield 'gold6', goldimg, 6
    gold2 = cv2.resize(goldimg, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    yield 'goldhalf11', gold2, 11
    # bright-value threshold (pale / silver titles)
    v = hsv[:, :, 2]
    _, br = cv2.threshold(v, 150, 255, cv2.THRESH_BINARY_INV)
    yield 'bright11', br, 11
    half = cv2.resize(inv, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    yield 'invhalf11', half, 11
    # red channel (gold is strong in red, iron is not)
    r = 255 - bgr[:, :, 2]
    yield 'red6', r, 6

def ocr_words(bgr):
    """Return list of (prep, word, height_fraction, x_frac, y_frac)."""
    out = []
    for name, img, psm in preps(bgr):
        try:
            d = pytesseract.image_to_data(img, config=f'--psm {psm}', output_type=pytesseract.Output.DICT, timeout=30)
        except Exception as e:
            out.append((name, 'OCRTIMEOUT', 0, 0, 0))
            continue
        H, W = img.shape[:2]
        for t, x, y, w, h, c in zip(d['text'], d['left'], d['top'], d['width'], d['height'], d['conf']):
            t = t.strip()
            if len(t) < 2:
                continue
            out.append((name, t, h / H, (x + w / 2) / W, (y + h / 2) / H))
    return out

def lev(a, b):
    if abs(len(a) - len(b)) > 3: return 9
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]

BAD = ['ROUGELITE', 'ROGUELITE', 'ROUGELIKE', 'ROGUELIKE', 'ROUGE', 'ROGUE', 'LITE']

def analyse(words):
    """words: list from ocr_words. Returns dict."""
    toks = []
    for name, t, hf, xf, yf in words:
        for part in re.split(r'[^A-Za-z]+', t):
            if len(part) >= 3:
                toks.append((part.upper(), hf, name, xf, yf))
    upp = [t[0] for t in toks]
    joined = ' '.join(upp)
    dusk = any(u == 'DUSK' or (len(u) in (4, 5) and lev(u, 'DUSK') <= 1 and u[0] == 'D') for u in upp) or 'DUSK' in joined
    knight = any('KNIGHT' in u or lev(u, 'KNIGHT') <= 1 for u in upp)
    flags = set()
    for u, hf, name, xf, yf in toks:
        for b in ('ROUGELITE', 'ROGUELITE', 'ROUGELIKE', 'ROGUELIKE'):
            if lev(u, b) <= 2 or b in u:
                flags.add(u)
        if u in ('ROUGE', 'ROGUE', 'LITE', 'ROUGELIT', 'OUGELITE', 'GELITE', 'UGELITE', 'ROUGEL', 'ROGUEL'):
            flags.add(u)
        if re.search(r'ROUGE|ROGUE|GELIT|UELIT', u):
            flags.add(u)
        # near-miss of KNIGHT that is not KNIGHT
        if u != 'KNIGHT' and 'KNIGHT' not in u and (lev(u, 'KNIGHT') == 1 or u in ('NIGHT', 'KNIGT', 'KNIHGT', 'KINGHT', 'KNGHT', 'KNIGH', 'NIGHTS')):
            flags.add(u)
        if u != 'DUSK' and len(u) == 4 and lev(u, 'DUSK') == 1 and u[0] in 'DO' :
            flags.add(u)
    # joined-string checks (words split by OCR)
    js = re.sub(r'[^A-Z]', '', joined)
    for b in ('ROUGELITE', 'ROGUELITE', 'DUSKNIGHT', 'DUSKKNIGT', 'DUSKNIGT', 'DUSKKNIGH'):
        if b in js and not (b == 'DUSKKNIGH' and 'DUSKKNIGHT' in js):
            flags.add('JOIN:' + b)
    # large words: height fraction >= 4.5% of picture height, alphabetic, >=4 letters
    large = {}
    for u, hf, name, xf, yf in toks:
        if hf >= 0.045 and len(u) >= 4 and hf < 0.5:
            large[u] = max(large.get(u, 0), round(hf, 3))
    return dict(dusk=dusk, knight=knight, flags=sorted(flags), large=large, ntok=len(toks))

def process(path):
    try:
        bgr = load(path)
    except Exception as e:
        return dict(path=path, error=str(e))
    try:
        words = ocr_words(bgr)
    except Exception as e:
        # e.g. a proof strip only a few pixels high: nothing to read at this size
        return dict(path=path, error='ocr failed: ' + str(e).strip().splitlines()[-1][:200], size=f'{bgr.shape[1]}x{bgr.shape[0]}')
    a = analyse(words)
    a['path'] = path
    a['tokens'] = sorted({p.upper() for n, t, *_ in words for p in re.split(r'[^A-Za-z]+', t) if len(p) >= 3})
    a['timeouts'] = sum(1 for n, t, *_ in words if t == 'OCRTIMEOUT')
    a['size'] = f'{bgr.shape[1]}x{bgr.shape[0]}'
    # which preps found DUSK / KNIGHT / flags
    a['preps_dk'] = sorted({n for n, t, *_ in words if re.search(r'DUSK|KNIGHT', t.upper())})
    a['preps_flag'] = sorted({n for n, t, *_ in words if re.search(r'ROUGE|ROGUE|LITE', t.upper())})
    return a

def paths_for(setname):
    if setname == 'A':
        return [p for p in ls('references/drafts/round-5/clean/') if 'Round 5 UI' in p]
    if setname == 'B':
        return [p for p in ls('references/drafts/round-6/clean/') if 'Round 6 UI' in p]
    if setname == 'C':
        # the 18 raw kit pictures at commit 1a721c2 (the commit named in the task mail)
        o = subprocess.run(['git', '-C', REPO, 'ls-tree', '-r', '--name-only', '1a721c2', 'references/drafts/round-7/kit/raw/'],
                           capture_output=True, check=True, text=True).stdout
        return [l for l in o.splitlines() if l.lower().endswith('.png')]
    if setname == 'D':
        # raw kit pictures that landed while this sweep ran (origin/main moved 1a721c2 -> beaeda0c)
        old = set(paths_for('C'))
        return [p for p in ls('references/drafts/round-7/kit/raw/') if p.lower().endswith('.png') and p not in old]
    if setname == 'E':
        # extra, outside the task's named sets: kit proof pictures (cuts and diagnostics made from the raw takes)
        # plus the one picture in kit/records. Added because proofs cut from K13b Take 1 were seen to carry ROUGELITE.
        return [p for p in ls('references/drafts/round-7/kit/proofs/') + ls('references/drafts/round-7/kit/records/')
                if p.lower().endswith(('.png', '.webp', '.jpg', '.jpeg'))]
    if setname == 'controls':
        r4 = ls('references/drafts/round-4/clean/')
        c = [p for p in r4 if re.search(r'Round 4 UI(10-[1-4]|17-1) ', p)]
        c += [p for p in ls('references/drafts/round-5/clean/') if 'Round 5 UI47-1 ' in p]
        return c
    raise SystemExit('unknown set')

def run(setname, workers=4):
    paths = paths_for(setname)
    outp = os.path.join(OUT, f'ocr_{setname}.jsonl')
    done = set()
    if os.path.exists(outp):
        for l in open(outp):
            done.add(json.loads(l)['path'])
    todo = [p for p in paths if p not in done]
    print(setname, 'total', len(paths), 'todo', len(todo), flush=True)
    with open(outp, 'a') as f, ThreadPoolExecutor(workers) as ex:
        for i, a in enumerate(ex.map(process, todo)):
            f.write(json.dumps(a) + '\n'); f.flush()
            if setname == 'controls' or i % 25 == 0:
                print(i, os.path.basename(a['path']), 'dusk', a.get('dusk'), 'knight', a.get('knight'),
                      'flags', a.get('flags'), 'preps_dk', a.get('preps_dk'), 'preps_flag', a.get('preps_flag'),
                      'large', a.get('large'), a.get('error', ''), flush=True)

def short(path):
    b = os.path.basename(path)
    m = re.search(r'Round \d (UI[\w\-]+|Kit .*?) (?:- Clean|Raw|.*raw)', b)
    b = re.sub(r'^Rouge lite Game - Round \d ', '', b)
    b = re.sub(r' - Clean.*$| Raw - .*$| raw - .*$', '', b)
    return b

def sheets(setname, per=24, cols=6, cellw=400):
    paths = paths_for(setname)
    d = os.path.join(OUT, 'sheets'); os.makedirs(d, exist_ok=True)
    cellh = 300
    def thumb(p):
        try:
            bgr = load(p)
        except Exception:
            bgr = np.zeros((100, 100, 3), np.uint8)
        h, w = bgr.shape[:2]
        s = min(cellw / w, (cellh - 22) / h)
        t = cv2.resize(bgr, (max(1, int(w * s)), max(1, int(h * s))), interpolation=cv2.INTER_AREA)
        return t
    index = []
    for si in range(0, len(paths), per):
        batch = paths[si:si + per]
        rows = (len(batch) + cols - 1) // cols
        sheet = np.full((rows * cellh, cols * cellw, 3), 40, np.uint8)
        with ThreadPoolExecutor(4) as ex:
            ths = list(ex.map(thumb, batch))
        for k, (p, t) in enumerate(zip(batch, ths)):
            r, c = divmod(k, cols)
            y0, x0 = r * cellh + 22, c * cellw + (cellw - t.shape[1]) // 2
            sheet[y0:y0 + t.shape[0], x0:x0 + t.shape[1]] = t
            cv2.putText(sheet, short(p)[:44], (c * cellw + 4, r * cellh + 16), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1, cv2.LINE_AA)
        name = f'{setname}_{si // per + 1:02d}.jpg'
        cv2.imwrite(os.path.join(d, name), sheet, [cv2.IMWRITE_JPEG_QUALITY, 70])
        index.append((name, [short(p) for p in batch]))
        print(name, len(batch), flush=True)
    json.dump(index, open(os.path.join(d, f'index_{setname}.json'), 'w'), indent=0)

if __name__ == '__main__':
    if sys.argv[1] == 'controls':
        run('controls')
    elif sys.argv[1] == 'run':
        run(sys.argv[2])
    elif sys.argv[1] == 'sheets':
        sheets(sys.argv[2])
