#!/usr/bin/env python3
"""take_final.py <writer> <in-mail file> : a later FINAL line of a writer whose first FINAL was taken.
Checks every owed file on the disk against the md5s the writer has stated (this mail in full or by its first
eight figures, or his earlier line for a file he calls unchanged), keeps the earlier line, writes finals/<writer>.txt
with the md5s as they stand, and runs final_check.py. Standard library only."""
import sys, re, os, hashlib, subprocess, shutil
sys.argv = sys.argv
w, mail = sys.argv[1], sys.argv[2]
src = open('final_check.py').read()
W = eval(re.search(r'^W = (\{.*?^\})', src, flags=re.M | re.S).group(1))
OUT = '/home/user/workspace/dk_compose/out'; R7 = '/home/user/workspace/dk_decisions/round7'
T = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True, text=True).strip()
def md5(p): return hashlib.md5(open(p, 'rb').read()).hexdigest()
owed = [(f'out/{m}/look/RULES.md', f'{OUT}/{m}/look/RULES.md') for m in W[w]]
c = f'{R7}/{w}_layout_writer/close'
owed += [(f'close/{n}', f'{c}/{n}') for n in ('row.md', 'edits.json', 'READING.md')]
txt = open(mail).read()
full = set(re.findall(r'\b[0-9a-f]{32}\b', txt)); short = set(re.findall(r'\b[0-9a-f]{8}\b', txt))
prev = open(f'finals/{w}.txt').read() if os.path.isfile(f'finals/{w}.txt') else ''
pfull = set(re.findall(r'\b[0-9a-f]{32}\b', prev))
lines, bad = [], []
for name, p in owed:
    h = md5(p)
    if h in full: how = 'given in full in this mail'
    elif h[:8] in short: how = 'given by its first eight figures in this mail'
    elif h in pfull: how = 'not named in this mail; as in his earlier FINAL line'
    else: how = None; bad.append(f'{name}: on disk {h}, stated nowhere by the writer')
    lines.append(f'{h} {name} ({how})')
if bad:
    print('NOT TAKEN', w); [print('  ', b) for b in bad]; sys.exit(1)
if prev:
    k = 1
    while os.path.exists(f'finals/{w}_prev{k}.txt'): k += 1
    shutil.copy(f'finals/{w}.txt', f'finals/{w}_prev{k}.txt'); kept = f'finals/{w}_prev{k}.txt'
else: kept = 'none'
head = txt.strip().split('\n')
first = next((l for l in head if 'FINAL' in l), head[0])[:400]
first = re.sub(r'\b[0-9a-f]{32}\b', lambda m: m.group(0)[:8], first)
open(f'finals/{w}.txt', 'w').write(
    f'A later FINAL line of /root/{w}_layout_writer, taken {T} MT, Wed Dec 2 (clock read). The mail as received: `{mail}`. His earlier line: `{kept}`.\n'
    f'Its first line (md5s cut to eight figures): {first}\n'
    'The owed files as they stand on the disk, each md5 stated by the writer:\n' + '\n'.join(lines) + '\n')
r = subprocess.run(['python3', 'final_check.py', w], capture_output=True, text=True)
print((r.stdout.strip().split('\n') or [''])[-2:], r.stderr[-200:])
