#!/usr/bin/env python3
"""Lines of the plan that more than one hand changes.

    python3 overlap.py --root <a checkout that integrate.py has NOT yet run on>

It copies the plan files of the checkout to a temp folder, runs the steps of integrate.py there one at a
time (bodies, strips, screens, then this folder's own steps) and writes `overlap.md` beside this script:
every line that a later step changed after an earlier step had changed it, with both forms. The checkout
itself is not written. LEAD-RULINGS.md is listed by row number only (its lines are long).
"""
import argparse, difflib, os, shutil, sys, tempfile
import integrate as I

def lines_of(root, rels):
    out = {}
    for rel in rels:
        p = os.path.join(root, rel)
        if os.path.isfile(p):
            out[rel] = I.read(p).split('\n')
    return out

def changed(before, after):
    """{file: [(old lines, new lines)]} for the files that differ."""
    out = {}
    for rel in after:
        a, b = before.get(rel, []), after[rel]
        if a == b:
            continue
        sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
        out[rel] = [(a[i1:i2], b[j1:j2]) for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag != 'equal']
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    plan = I.Plan(I.last_existing_number(root))
    tmp = tempfile.mkdtemp(prefix='dk_overlap_')
    try:
        I.copy_tree(root, tmp, ['game-plan', I.SHEETS, I.CAP_MAIN, I.CAP_PACK])
        rels = I.plan_md_files(tmp) + [I.CAP_MAIN, I.CAP_PACK]
        I.replace_placeholders(tmp, plan)
        I.write_section(tmp, plan)
        steps = []
        state = lines_of(tmp, rels)
        scratch = tempfile.mkdtemp(prefix='dk_apply_')
        for name, _ in I.DRAFTERS:
            code, out, per, made, already = I.run_script(name, plan, tmp, scratch)
            if code != 0:
                print('apply.py of %s stopped' % name); sys.exit(1)
            I.replace_placeholders(tmp, plan)
            now = lines_of(tmp, rels)
            steps.append((name, changed(state, now)))
            state = now
        shutil.rmtree(scratch, ignore_errors=True)
        I.add_pointers(tmp, plan); I.add_read_with(tmp, plan); I.fix_captions(tmp, plan); I.lead_edits(tmp, plan)
        now = lines_of(tmp, rels)
        steps.append(('this script', changed(state, now)))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    # a line written by an earlier step and replaced by a later one
    written = {}   # (file, line text) -> step
    rep = ['# Lines changed by more than one hand', '', 'Root: `%s`. Order of the steps: bodies, strips, screens, this script.' % root, '']
    count = 0
    for name, ch in steps:
        for rel, blocks in sorted(ch.items()):
            for old, new in blocks:
                for l in old:
                    first = written.get((rel, l))
                    if first and first != name:
                        count += 1
                        key = l.split(' | ')[0].strip('| ') if rel == I.LR_FILE else None
                        rep.append('## %d. `%s`: %s, then %s' % (count, rel, first, name))
                        rep.append('')
                        if key:
                            rep.append('Row %s. The later hand changed the row the earlier hand had changed.' % key)
                        else:
                            rep.append('After %s:' % first); rep.append(''); rep.append('```'); rep.append(l[:1500]); rep.append('```')
                            near = difflib.get_close_matches(l, new, n=1, cutoff=0.3)
                            rep.append(''); rep.append('After %s:' % name); rep.append(''); rep.append('```'); rep.append((near[0] if near else '(line removed)')[:1500]); rep.append('```')
                        rep.append('')
                for l in new:
                    written[(rel, l)] = name
    rep.insert(3, 'Found: %d.' % count)
    I.write(os.path.join(I.HERE, 'overlap.md'), '\n'.join(rep) + '\n')
    print('%d lines changed by more than one hand; see overlap.md' % count)

if __name__ == '__main__':
    main()
