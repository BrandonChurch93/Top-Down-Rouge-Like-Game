#!/usr/bin/env python3
"""Shared code of the sound plan writer's scripts. ASCII only."""
import csv, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
R7 = os.path.dirname(HERE)

# reader code -> folder name under round7
READERS = [
    ('WPN', 'weapon_sound_reader'),
    ('RID', 'rider_sound_reader'),
    ('ENM', 'enemy_sound_reader'),
    ('ELB', 'elite_boss_sound_reader'),
    ('LRD', 'lord_sound_reader'),
    ('LND', 'land_sound_reader'),
    ('RUN', 'run_screen_sound_reader'),
    ('MNU', 'menu_sound_reader'),
    ('STO', 'store_sound_reader'),
]
READER_COLS = ['row', 'group', 'event', 'plan_ref', 'when', 'how_often', 'plan_says_sound',
               'sounds_like', 'length_s', 'loop', 'variants', 'tier', 'shares_cue_with',
               'members', 'old_cue', 'note']
GROUPS = [
    ('M', 'Knight and mount'),
    ('W', 'Weapons'),
    ('X', 'Mutations, relics and other effects on the rider'),
    ('E', 'Regular enemies'),
    ('L', 'Elites'),
    ('B', 'Bosses and giants'),
    ('D', 'Lords'),
    ('P', 'Pickups'),
    ('U', 'Interface'),
    ('R', 'Cards, chests, rewards and milestones'),
    ('A', 'Ambience of a place'),
    ('S', 'Music and stingers'),
]
GROUP_NAME = dict(GROUPS)
GROUP_ORDER = [g for g, _ in GROUPS]
TIERS = ['must', 'should', 'could']
CUE_COLS = ['id', 'group', 'name', 'plays_when', 'sounds_like', 'length_s', 'loop', 'takes',
            'tier', 'check', 'from_rows', 'old_cue']
MUSIC_COLS = ['id', 'where', 'mood', 'tempo_bpm', 'instruments']


def clean(s):
    return re.sub(r'\s+', ' ', (s or '').replace('\t', ' ')).strip()


def reader_path(folder):
    return os.path.join(R7, folder, 'events.tsv')


def load_reader(code, folder):
    """Rows of one reader's events.tsv as dicts, with key 'key' = CODE:row. Tolerant of
    missing columns; faults are returned as a list of strings."""
    path = reader_path(folder)
    faults = []
    rows = []
    if not os.path.exists(path):
        return None, ['%s: no file %s' % (code, path)]
    with open(path, encoding='utf-8', newline='') as f:
        lines = f.read().split('\n')
    if lines and lines[-1] == '':
        lines.pop()
    if not lines:
        return [], ['%s: empty file' % code]
    head = [h.strip() for h in lines[0].split('\t')]
    for c in READER_COLS:
        if c not in head:
            faults.append('%s: column missing: %s' % (code, c))
    seen = set()
    for n, line in enumerate(lines[1:], start=2):
        if not line.strip():
            continue
        cells = line.split('\t')
        if len(cells) != len(head):
            faults.append('%s: line %d has %d cells, header has %d' % (code, n, len(cells), len(head)))
        d = {h: clean(cells[i]) if i < len(cells) else '' for i, h in enumerate(head)}
        for c in READER_COLS:
            d.setdefault(c, '')
        r = d['row']
        if r in seen:
            faults.append('%s: row number twice: %s' % (code, r))
        seen.add(r)
        d['reader'] = code
        d['key'] = '%s:%s' % (code, r)
        rows.append(d)
    return rows, faults


def load_all_readers():
    out = {}
    faults = []
    missing = []
    for code, folder in READERS:
        rows, fl = load_reader(code, folder)
        if rows is None:
            missing.append(code)
            continue
        faults += fl
        for d in rows:
            out[d['key']] = d
    return out, faults, missing


def split_members(cell):
    return [m.strip() for m in (cell or '').split(';') if m.strip()]


def read_tsv(path):
    with open(path, encoding='utf-8', newline='') as f:
        rd = csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE)
        return [dict(r) for r in rd]


def write_tsv(path, cols, rows):
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write('\t'.join(cols) + '\n')
        for r in rows:
            cells = [clean(str(r.get(c, ''))) for c in cols]
            f.write('\t'.join(cells) + '\n')


def fnum(x, default=None):
    try:
        return float(x)
    except Exception:
        return default


def fmt_s(x):
    """Seconds without trailing zeros."""
    s = ('%.2f' % x).rstrip('0').rstrip('.')
    return s


def load_rates():
    with open(os.path.join(HERE, 'rates.json'), encoding='utf-8') as f:
        return json.load(f)


def is_ascii(s):
    try:
        s.encode('ascii')
        return True
    except UnicodeEncodeError:
        return False
