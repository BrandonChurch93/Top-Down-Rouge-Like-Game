#!/usr/bin/env python3
"""face-widths.py: the widths of the plan's own typefaces, as a table the fit test reads (tests/ui/fit.test.ts).

    python3 tests/ui/fit/face-widths.py            writes src/ui/face-widths.json
    python3 tests/ui/fit/face-widths.py --check    writes nothing; exit 1 if the file on hand differs

The plan judges a string's fit by the real measure alone (game-plan/LEAD-RULINGS.md LR512 (5)(a)); its tool is
research/round7/compose/dk/measure.py, which shapes each line with HarfBuzz in the font files of
research/round7/compose/fonts/ at the weight, letter spacing and features of styles.json. Those font files are
not part of the built game (the page still draws in a stand-in face), and npm test has no HarfBuzz. So this
script, run by hand where uharfbuzz is installed, shapes with the same calls as dk/measure.py (_hbfont, _features,
_advance) and keeps, for every face, weight and letter-spacing mode a style of src/data/ui/styles.json names:
  adv   the advance of each character alone, in em;
  pair  for each two characters in a row, what the two together are wider or narrower than their two advances
        (kerning, a ligature), in em, where it is not nothing.
A line's width is then the sum of its characters' advances and its pairs' differences, plus the style's letter
spacing a character. The script proves the table on every string of src/data/text.json with its blanks at their
longest: it prints, and writes into the file, the most the sum differs from HarfBuzz's own width of the whole line.
The characters are every character of the strings of src/data/*.json and of the carried layouts, and ASCII.
The fonts are read from the working tree where research/ is checked out, else from the commit (git cat-file).
Nothing here is a number of the game: SCALE and ROUND are how fine HarfBuzz is asked and how fine the table is kept.
"""
import hashlib, itertools, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
OUT = os.path.join(ROOT, 'src', 'ui', 'face-widths.json')   # under src/ui: the game's own-words measure reads it too (the lead, Dec 3, 2026, 4:42 AM MT; one writer, this script)
FONTS = 'research/round7/compose'          # styles.json names its font files from this folder
SCALE = 1024                                # dk/measure.py _FINE: HarfBuzz is asked at 1024 times the font's units
ROUND = 6                                   # places of an em kept
NOTHING = 10 ** -ROUND


def load(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f: return json.load(f)


def strings_of(node, out):
    if isinstance(node, str): out.append(node)
    elif isinstance(node, dict):
        for k, v in node.items(): out.append(k); strings_of(v, out)
    elif isinstance(node, list):
        for v in node: strings_of(v, out)


def charset():
    words = []
    data = os.path.join(ROOT, 'src', 'data')
    for name in sorted(os.listdir(data)):
        if name.endswith('.json') and name != 'MANIFEST.json': strings_of(load(os.path.join('src', 'data', name)), words)
    layouts = os.path.join(ROOT, 'src', 'ui', 'layouts')
    for screen in sorted(os.listdir(layouts)):
        folder = os.path.join(layouts, screen)
        if not os.path.isdir(folder): continue
        for name in sorted(os.listdir(folder)):
            def walk(el):
                for k in ('text',):
                    if k in el: words.append(str(el[k]))
                for v in (el.get('vars') or {}).values(): words.append(str(v))
                for c in el.get('children', []) or []: walk(c)
            for el in load(os.path.join('src', 'ui', 'layouts', screen, name)).get('elements', []): walk(el)
    chars = set(chr(c) for c in range(0x20, 0x7f))
    for w in words: chars.update(ch for ch in w if ch >= ' ')
    return sorted(chars)


def font_bytes(rel):
    path = os.path.join(ROOT, FONTS, rel)
    if os.path.exists(path):
        with open(path, 'rb') as f: return f.read()
    return subprocess.run(['git', 'cat-file', 'blob', f'HEAD:{FONTS}/{rel}'], cwd=ROOT, check=True, capture_output=True).stdout


def features(styles, tracked):
    f = {}
    for tag in re.findall(r"'(\w{4})'\s*(\d+|on|off)?", styles.get('features', '')):
        f[tag[0]] = tag[1] not in ('0', 'off')
    if tracked: f['liga'] = False; f['clig'] = False; f['calt'] = False      # dk/measure.py _features
    return f


def fill_longest(text, longest):
    """A string of the text file with every blank at its longest value, and a plural at its longest form."""
    while True:
        m = re.search(r'\{([a-z_]+), plural, ', text)
        if not m: break
        k = m.end(); depth = 1
        while depth:
            depth += {'{': 1, '}': -1}.get(text[k], 0); k += 1
        forms = re.findall(r'(?:one|other|=\d+) \{([^{}]*)\}', text[m.end():k - 1])
        text = text[:m.start()] + max((f.replace('#', longest.get(m.group(1), '')) for f in forms), key=len) + text[k:]
    return re.sub(r'\{([a-z_]+)\}', lambda m: longest.get(m.group(1), m.group(0)), text)

SAMPLE_LONGEST = 4      # whole lines kept in the file for the test: this many of the longest
SAMPLE_EVERY = 40       # and every one of this many


def main(argv):
    import uharfbuzz as hb
    styles = load('src/data/ui/styles.json')
    text = load('src/data/text.json')
    longest = {k: str(v['longest']) for k, v in text['placeholders'].items()}
    proof = sorted({fill_longest(s, longest) for s in text['strings'].values()})
    chars = charset()
    modes = sorted({(st['font'], int(st['weight']), bool(st.get('tracking_em'))) for st in styles['styles'].values()})
    out = {'_note': 'Made by tests/ui/fit/face-widths.py; never edited by hand. Widths in em.', 'source': {}, 'shaper': f'HarfBuzz {hb.version_string()}',
           'features': styles.get('features', ''), 'chars': len(chars), 'faces': {}, 'proof': {}, 'missing': []}
    tmp = tempfile.mkdtemp(prefix='face_widths_')
    worst_all = 0.0
    for fam in sorted({m[0] for m in modes}):
        rel = styles['fonts'][fam]['file']; raw = font_bytes(rel)
        out['source'][fam] = {'file': f'{FONTS}/{rel}', 'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw)}
        path = os.path.join(tmp, os.path.basename(rel))
        with open(path, 'wb') as f: f.write(raw)
        face = hb.Face(hb.Blob.from_file_path(path)); upem = face.upem * SCALE
        for _fam, weight, tracked in [m for m in modes if m[0] == fam]:
            font = hb.Font(face); font.scale = (upem, upem); font.set_variations({'wght': float(weight)})
            feats = features(styles, tracked)
            out['missing'] = sorted(set(out.get('missing', [])) | {c for c in chars if font.get_nominal_glyph(ord(c)) is None})
            def advance(s):
                buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties(); hb.shape(font, buf, feats)
                return sum(p.x_advance for p in buf.glyph_positions) / upem
            adv = {c: advance(c) for c in chars}
            pair = {}
            for a, b in itertools.product(chars, repeat=2):
                d = advance(a + b) - adv[a] - adv[b]
                if abs(d) > NOTHING: pair[a + b] = round(d, ROUND)
            def summed(s): return sum(adv[c] for c in s) + sum(pair.get(s[i:i + 2], 0) for i in range(len(s) - 1))
            worst = max((abs(summed(s) - advance(s)), s) for s in proof)
            worst_all = max(worst_all, worst[0])
            mode = 'tracked' if tracked else 'plain'
            out['faces'].setdefault(fam, {}).setdefault(str(weight), {})[mode] = {'adv': {c: round(v, ROUND) for c, v in adv.items()}, 'pair': pair}
            # Whole lines as HarfBuzz shapes them, for the test to add up again from the table: the longest and every SAMPLE_EVERY-th.
            lines = sorted(set(sorted(proof, key=len)[-SAMPLE_LONGEST:]) | set(proof[::SAMPLE_EVERY]))
            out['proof'][f'{fam} {weight} {mode}'] = {'strings': len(proof), 'worst_em': round(worst[0], ROUND), 'worst_string': worst[1],
                                                      'lines': {l: round(advance(l), ROUND) for l in lines}}
            print(f'face-widths: {fam} {weight} {mode}: {len(adv)} characters, {len(pair)} pairs; over {len(proof)} strings the sum differs from the whole line by {worst[0]:.6f} em at most ("{worst[1][:60]}")')
    made = json.dumps(out, ensure_ascii=False, indent=1, sort_keys=True) + '\n'
    if '--check' in argv:
        try:
            with open(OUT, encoding='utf-8') as f: same = f.read() == made
        except OSError: same = False
        print(f'face-widths: the file on hand {"equals" if same else "DIFFERS FROM"} what the fonts give')
        return 0 if same else 1
    with open(OUT, 'w', encoding='utf-8') as f: f.write(made)
    print(f'face-widths: wrote {os.path.relpath(OUT, ROOT)}, {len(made.encode("utf-8"))} bytes; worst of all {worst_all:.6f} em')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
