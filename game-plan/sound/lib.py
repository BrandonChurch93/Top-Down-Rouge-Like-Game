#!/usr/bin/env python3
"""Shared code of the sound plan writer's scripts. ASCII only."""
import csv, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))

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
    ('S', 'The boss warning: war horns and drum'),
]
GROUP_NAME = dict(GROUPS)
GROUP_ORDER = [g for g, _ in GROUPS]
TIERS = ['must', 'should', 'could']
CUE_COLS = ['id', 'group', 'name', 'plays_when', 'sounds_like', 'length_s', 'loop', 'takes',
            'tier', 'check', 'from_rows', 'old_cue']
MUSIC_COLS = ['id', 'where', 'mood', 'tempo_bpm', 'instruments', 'kind', 'beside']


def clean(s):
    return re.sub(r'\s+', ' ', (s or '').replace('\t', ' ')).strip()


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
