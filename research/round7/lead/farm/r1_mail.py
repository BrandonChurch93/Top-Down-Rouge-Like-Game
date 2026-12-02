#!/usr/bin/env python3
import json, re, os, collections
r = json.load(open('r1/by_writer.json'))
os.makedirs('r1/mail', exist_ok=True)
for w, blk in r.items():
    out = ['YOUR BLOCK (MEASURED by me from the workers\' logs and my receipt)']
    for b in blk:
        line = f"- `{b['module']}`: {b['drawn']} pictures at 150% (worker {b['letter']})"
        if b['held']:
            line += f"; {len(b['held'])} of them held, because your own picture of the same name is younger than 7:06 PM MT: yours stands in `out/{b['module']}/`, the farm's set is in `lead/farm/r1/held/{b['module']}/`"
        if b['module'] in ('pause', 'leave_prompt'):
            n = 17 if b['module'] == 'pause' else 8
            line += f"; my receipt split {n} sets (your own measures files, younger than 7:06 PM MT, were kept and the farm's pictures written beside them): mended at 7:28 PM MT, the farm's measures stand beside the farm's pictures and yours are in `lead/farm/r1/held_local/{b['module']}/`"
        tops = [(s, p, [l for l in g if not l.startswith(' ')]) for s, p, g in b['lines']]
        reasons = collections.Counter()
        for s, p, g in b['lines']:
            for l in g:
                if l.startswith(' '): reasons[(s, re.sub(r'\s+', ' ', l.strip()))] += 1
        nmiss = sum(1 for s, p, g in tops for l in g if re.match(r'MISS\s+\S+_t\d+', l))
        if b['lines']:
            line += f". MISS: {nmiss} picture(s), on " + ', '.join(sorted(set(s for s, p, g in b['lines']))) + f" (logs `lead/farm/r1/logs_{b['letter']}/`, files `{b['module']}__<shape>.log`). The tool's reasons, each once, with how many pictures carry it:"
            out.append(line)
            for (s, l), n in sorted(reasons.items(), key=lambda x: (x[0][0], -x[1])):
                out.append(f"  {s}, {n} time(s): `{l[:420]}`")
        else:
            out.append(line + '. No MISS, ERROR or OWED line in the final logs.')
    open(f'r1/mail/{w}.md', 'w').write('\n'.join(out) + '\n')
    print(w, len('\n'.join(out)))
