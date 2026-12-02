#!/usr/bin/env python3
# counts.py: every count and sum used in parts 2 to 5 of PRACTICE.md.
# Inputs are figures STATED by the pages named in PRACTICE.md (read Dec 2, 2026). Run: python3 counts.py
def mmss(s):
    m, x = s.split(':'); return int(m) * 60 + int(x)
def fmt(sec):
    return '%d:%02d' % (sec // 60, sec % 60)

print('== Vampire Survivors (wiki Music page)')
print('base tracks: 42 listed + 13 unlisted =', 42 + 13)
print('with expansions: 209 listed + 18 unlisted =', 209 + 18)

print('== Halls of Torment (wiki Soundtrack page)')
hot = [('Campfire', '4:05', 'hub'), ('Haunted Caverns', '7:25', 'stage'), ('Ember Grounds', '8:01', 'stage'),
       ('Forgotten Viaduct', '8:05', 'stage'), ('Frozen Depths', '6:47', 'stage'), ('Chambers of Dissonance', '7:35', 'stage'),
       ('The Vault', '5:56', 'stage'), ('Lord Battle', '1:41', 'boss')]
hot += [('Bardsong %02d - %s' % (n, lv), l, 'bard') for n, l in ((1, '2:18'), (2, '2:00'), (3, '2:00')) for lv in ('Low', 'Medium', 'High')]
print('tracks:', len(hot))
for kind in ('hub', 'stage', 'boss', 'bard'):
    rows = [mmss(l) for _, l, k in hot if k == kind]
    print(' ', kind, 'count', len(rows), 'total', fmt(sum(rows)), 'shortest', fmt(min(rows)), 'longest', fmt(max(rows)))
stage = [mmss(l) for _, l, k in hot if k == 'stage']
print('  stage mean', fmt(round(sum(stage) / len(stage))))
print('  all 17 total', fmt(sum(mmss(l) for _, l, _ in hot)))
print('  hub + stage + boss (no bard) total', fmt(sum(mmss(l) for _, l, k in hot if k != 'bard')))

print('== Survivor.io (fan upload, timestamps in its description)')
sio = [('Main Background', '0:00'), ('CG 01 BGM', '0:32'), ('LaoHuJi BeiJing BGM', '1:04'), ('Mission GoldMine BGM', '1:36'),
       ('Mission1_BG', '3:00'), ('MIssion2_BG', '4:04'), ('Mission3_BG', '5:24'), ('Mission4_BG', '6:38'), ('Mission5_BG', '7:40'),
       ('Mission6_BG', '8:42'), ('Mission7_BG', '10:02'), ('Mission8_BG', '11:06'), ('Mission9_BG', '12:26'), ('Mission10_BG', '13:36'),
       ('Boss Zhan BG', '15:18'), ('BossZhanBG_Final', '15:52')]
print('entries:', len(sio))
lens = [(sio[i][0], mmss(sio[i + 1][1]) - mmss(sio[i][1])) for i in range(len(sio) - 1)]
for n, l in lens: print('  %-22s %3d s' % (n, l))
mission = [l for n, l in lens if n.lower().startswith('mission') and n[7:8].isdigit()]
print('  numbered mission entries:', len(mission), 'shortest', min(mission), 's longest', max(mission), 's mean', round(sum(mission) / len(mission)), 's total', fmt(sum(mission)))
print('  boss entries:', len([n for n, _ in sio if n.startswith('Boss')]), '(length of the last entry is not derivable from timestamps)')

print('== Brotato (third-party inventory of the game files, version 1.1.15.4)')
print('WAV effect files: 168; music in the files: 6 licensed + 5 by Adonai =', 6 + 5)
print('== Chronicon: Survivors soundtrack: 1 main + 6 level + 6 boss =', 1 + 6 + 6)
print('== 20 Minutes Till Dawn unofficial gamerip: 2 tracks,', fmt(mmss('1:12') + mmss('1:50')))
print('== Archero gamerip: 1 track, 0:56')
sb = ['Before Concession Ingame Soundtrack', 'Damage Received SFX Sound', 'GAME OVER SFX', 'Gameplay Battle SFX', 'Gatti Amari Ingame Soundtrack',
      'Gaze Up The Stars Ingame Music', 'Green Copper Intent Ingame Music', 'Jackpot Chest Drop SFX Sound', 'Jewel Collect SFX Sound',
      'Knife Throwing SFX Sound', 'Large Scale Heavy Fire Battle SFX', 'Level Up Sfx Sound', 'Menu Selection SFX Sounds',
      'No Mortals Allowed Ingame Music', 'Peji Eighteen ingame Soundtrack', 'Reincarnated Echoes SFX Soundtrack', 'Song Of Mana SFX Sound',
      'Start Button Select SFX Sound', 'When The Clouds Drown Ingame Soundtrack']
mus = [n for n in sb if 'Soundtrack' in n or 'Music' in n]
print('== Vampire Survivors soundboard:', len(sb), 'entries; named Soundtrack or Music', len(mus), '; the rest', len(sb) - len(mus))

print('== Published ranges for how many effects a game ships')
gen = [('Sorceress, complete indie pack, distinct', 30, 80), ('UnlockSFX, small game, distinct', 30, 100),
       ('Free Game Design Tools, jam game', 20, 40), ('Free Game Design Tools, short narrative indie, unique', 100, 200),
       ('Free Game Design Tools, full-length action or RPG indie, with variations', 400, 800),
       ('StraySpark, small game, unique', 200, 500), ('Cubix, example 2D mobile game, custom effects', 120, 120)]
for n, a, b in gen: print('  %-70s %4d to %4d' % (n, a, b))
sor = [('UI sounds', 5, 15), ('Combat', 5, 15), ('Movement', 5, 10), ('Magic / abilities', 4, 12), ('Environment / ambient', 3, 8), ('Stingers / victory', 3, 6)]
print('  Sorceress six categories sum:', sum(a for _, a, _ in sor), 'to', sum(b for _, _, b in sor))
print('  UnlockSFX: core 18 + genre 9 to 14 =', 18 + 9, 'to', 18 + 14, '; checklist 77')

print('== Nov 27 list (research/round2/sound_asset_list.md, Source split table)')
old = [('Knight and mount', 16, 4), ('Weapons', 36, 30), ('Regular enemies', 26, 1), ('Elites and bosses', 16, 8), ('Pickups', 12, 0),
       ('Interface', 14, 0), ('Cards, chests and milestones', 8, 4), ('Landscape ambience', 16, 2)]
for n, a, b in old: print('  %-30s %3d' % (n, a + b))
print('  total', sum(a + b for _, a, b in old))

print('== Music route arithmetic (rate: 1,000 credits a minute, part 1 section 1.7)')
RATE = 1000
caps = (('Starter', 17), ('Creator', 62), ('Pro', 304))
def route(name, lands_len, home, boss, lord):
    minutes = 8 * lands_len + home + boss + lord
    tracks = 8 + 3
    print('  %-34s tracks %2d  minutes %5.1f  one take %6d credits  two takes %6d' % (name, tracks, minutes, minutes * RATE, 2 * minutes * RATE))
    print('     months of the generation limit for one take:', ', '.join('%s %.1f' % (p, minutes / c) for p, c in caps))
    return minutes
route('Short loops (1.5 min a land)', 1.5, 1.0, 1.0, 1.5)
route('Middle (3 min a land)', 3.0, 1.5, 1.5, 2.0)
route('Long (7 min a land)', 7.0, 4.0, 1.7, 2.0)
print('  how often a land loop repeats in a run: 1.5 min loop in 8 to 10 min: %.1f to %.1f times; 3 min: %.1f to %.1f; 7 min: %.1f to %.1f'
      % (8 / 1.5, 10 / 1.5, 8 / 3, 10 / 3, 8 / 7, 10 / 7))
print('  15 minute final level: 1.5 min loop %.0f times, 3 min %.0f times, 7 min %.1f times' % (15 / 1.5, 15 / 3, 15 / 7))

print('== File size arithmetic (bit rate times seconds / 8)')
def kb(kbps, sec): return kbps * 1000 * sec / 8 / 1024
print('  1 s mono 16 bit 44.1 kHz WAV: %.0f KiB; 1 s at 96 kbps: %.0f KiB; 1 s at 128 kbps: %.0f KiB' % (44100 * 2 / 1024, kb(96, 1), kb(128, 1)))
print('  20 s bed at 128 kbps: %.0f KiB; 30 s bed: %.0f KiB' % (kb(128, 20), kb(128, 30)))
for m in (15.5, 30.0, 63.7):
    print('  %.1f min music at 128 kbps: %.1f MiB; at 192 kbps: %.1f MiB' % (m, kb(128, m * 60) / 1024, kb(192, m * 60) / 1024))
print('  45 ms gap in samples at 44.1 kHz:', round(0.045 * 44100), '; 1024 priming samples at 44.1 kHz: %.1f ms' % (1024 / 44100 * 1000))
print('  pitch: rate 0.94 to 1.06 in cents: %.0f to %.0f' % (1200 * __import__('math').log2(0.94), 1200 * __import__('math').log2(1.06)))

print('== Decoded size in memory (assumption: 32 bit float samples, 44.1 kHz; not from a fetched page)')
for label, sec in (('1 s effect', 1), ('30 s bed', 30), ('1.5 min loop', 90), ('3 min track', 180), ('7 min track', 420)):
    print('  %-13s mono %6.1f MiB  stereo %6.1f MiB' % (label, 44100 * 4 * sec / 1048576, 44100 * 8 * sec / 1048576))
print('  11 tracks of the short set (15.5 min) decoded at once, stereo: %.0f MiB' % (44100 * 8 * 15.5 * 60 / 1048576))
print('== Sources: URLs in PRACTICE.md')
import re, os
if os.path.exists('PRACTICE.md'):
    t = open('PRACTICE.md').read()
    i = t.find('## Part 2.')
    for name, part in (('part 1', t[:i] if i > 0 else t), ('parts 2 to 5', t[i:] if i > 0 else '')):
        urls = set(u.rstrip('.,;)') for u in re.findall(r'https?://[^\s`|)]+', part))
        print('  distinct URLs in', name + ':', len(urls))
    print('  lines:', t.count('\n'), ' labels: MEASURED', len(re.findall(r'MEASURED', t)), 'STATED', len(re.findall(r'STATED', t)),
          'UNKNOWN', len(re.findall(r'UNKNOWN', t)), 'PROPOSAL', len(re.findall(r'PROPOSAL', t)), 'HIS', len(re.findall(r'\bHIS\b', t)))

print('== Music at the lead ruling of 11:21 AM MT, Dec 2: 8 land tracks and the lord 120 s, boss and home 90 s')
secs = 8 * 120 + 120 + 90 + 90
mins = secs / 60
print('  tracks 11, seconds', secs, ', minutes %.1f' % mins)
for label, rate in (('budget rate 1,000 a minute', 1000), ('published about 900 a minute', 900)):
    print('  %-30s one take %6d  two takes %6d' % (label, mins * rate, 2 * mins * rate))
for p, g, d in (('Starter', 17, 30), ('Creator', 62, 250), ('Pro', 304, 500)):
    print('  %-8s generation limit %3d min: takes of the whole set in one month %.2f ; download limit %3d min: sets %.2f' % (p, g, g / mins, d, d / mins))
