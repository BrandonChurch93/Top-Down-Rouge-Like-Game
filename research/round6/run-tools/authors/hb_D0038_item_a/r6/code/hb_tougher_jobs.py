"""Stage one take of each unblocked tougher regular, using exact entry pass-ins."""
import argparse
import json
from pathlib import Path
import re

W = Path('/home/user/workspace')
R = W / 'r6'
G = W / 'game'

def first_path(code):
    return W / f'r5/refs/cut3/{code}.png'

def floor_path(code):
    return W / f'r3/refs/LA{code}_pick.jpg'

def r5_path(code):
    assert code.startswith('EN')
    return next(iter((G / 'references/drafts/round-5/clean').glob(f'Rouge lite Game - Round 5 {code} - Clean - *.webp')))

def write_job(entry):
    t = entry['new']
    cut = next(re.match(r'(EN\d+-\d+) cut-out', ref)[1] for ref in entry['pass_in'] if 'cut-out' in ref)
    land = next(re.match(r'LA(\d+) floor', ref)[1] for ref in entry['pass_in'] if ref.startswith('LA'))
    refs = [first_path(cut), floor_path(land)]
    if entry['action'] == 'edit':
        old = r5_path(entry['follows'])
        refs.insert(0, old)
        direction = 'Edit image 1 only, the exact current tougher form; preserve its silhouette and dimensions. Image 2 is the regular form for contrast, never an additional subject. Image 3, the land floor, is for value contrast only.'
    else:
        direction = 'Draw a tougher version of the one cut-out in image 1. Match its camera, bearing, pose, articulation and proportions, and keep all the gear named below. Image 2, the land floor, is for value contrast only.'
    for ref in refs:
        assert ref.is_file(), ref
    projection = ('Crop nothing. One full figure, centred with a transparent margin on all sides. Match the fine dark hand-painted edge, body detail, solid forms, layered natural brush texture and lighting of the cut-out. '
                  'True RGBA transparency, no terrain backdrop, dark field, scenery, title, border, labels, palette, checkerboard or studio shadow. Preserve earth clumps only where the cut-out actually has them. '
                  'Make the new tonal split decisive at tiny game size: wide coherent masses of the named chalk-white or pitch-black material, not flecks. Fine dark incised seams and selectively shaded edges should not wash out the specified large tonal planes.')
    shot = any('LR199' in entry['test'] and s in entry['change'].lower() for s in ['arrow tip','spearhead','fire orb'])
    projectile = ('The active projectile alone gets reserved stroke #CD2449, exactly on the named tip or orb. Do not spill it onto the weapon shaft, hands, clothing, body, reflected surfaces, aura, floor, or motion trail.'
                  if shot else 'No #CD2449, #E63962, red-pink or magenta on the figure, gear or under it.')
    pic = f'{t}_t1'
    prompt_file = R / f'prompts/{pic}.txt'
    prompt = '\n'.join([f'One isolated DUSK KNIGHT production cut-out, {entry["name"]}. Do not print a title or any text.', direction, 'Change: '+entry['change'], 'Keep: '+entry['keep'], projection, projectile])
    if not (R / f'gen/{pic}.png').is_file():
        prompt_file.write_text(prompt+'\n')
    return dict(pic=t,take=1,prompt_file=str(prompt_file.relative_to(W)),filename=f'r6/gen/{pic}',aspect_ratio='1:1',images=list(map(str,refs)),background='transparent')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('sheets', nargs='+')
    a = parser.parse_args()
    entries = json.loads((G / 'references/ROUND6-ENTRIES.json').read_text())
    for sheet in a.sheets:
        jobs = [write_job(e) for e in entries if e['sheet']==sheet and not e['after'] and e['group']=='tougher regulars']
        assert jobs, sheet
        (R / f'jobs/hb_{sheet}_t1.json').write_text(json.dumps(jobs,indent=2)+'\n')
