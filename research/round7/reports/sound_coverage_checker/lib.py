# lib.py: helpers of sound_coverage_checker. Own code; nothing of the writer's is imported.
import csv, re, os, sys
# The plan files. Second run (the lead's word of 12:40 PM): the repo at commit 5cf695e2, taken out read only into
# plan_5cf695e2/ of this folder with `git -C /tmp/dk_integrate archive 5cf695e2 game-plan PLAN.md`.
# The first two passes read the copy /tmp/lead_cite/tree; set DK_PLAN to that path to run them again as they were.
PLAN = os.environ.get('DK_PLAN', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'plan_5cf695e2'))
GP = PLAN + '/game-plan'
STORE = GP if os.path.exists(GP + '/PACKS.md') else '/home/user/workspace/dk_decisions/round7/store_plan_writer'   # PACKS.md: in the plan at 5cf695e2; before that only in the store writer's folder
HERE = os.path.dirname(os.path.abspath(__file__))

def tsv(path):
    with open(path, encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE))

def write_tsv(path, header, rows):
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write('\t'.join(header) + '\n')
        for r in rows:
            cells = [re.sub(r'[\t\r\n]+', ' ', str(c)) for c in r]
            assert len(cells) == len(header), (len(cells), header, cells[:3])
            f.write('\t'.join(cells) + '\n')

def lines(path):
    with open(path, encoding='utf-8') as f:
        return f.read().split('\n')

def norm(s):
    s = s.lower().replace("'", '').replace('\u2019', '')
    s = re.sub(r'[^a-z0-9]+', ' ', s)
    return ' ' + ' '.join(s.split()) + ' '

def build(argv):
    if len(argv) < 2:
        sys.exit('usage: %s <folder of the build to check>' % argv[0])
    return os.path.abspath(argv[1])

def split_row(line):
    # a markdown table row -> cells
    return [c.strip() for c in line.strip().strip('|').split('|')]
