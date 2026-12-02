"""Lines of every wrapped text of every layout of a root, as the live lint lays them with the longest values (a spy on
measure.broken and measure.line_widths; no render). argv: out file. Env: DK_COMPOSE the root, DK_REPO the plan copy."""
import sys, glob, json, os, hashlib
import dk; assert dk.__file__.startswith('/home/user/workspace/dk_compose/'), dk.__file__
from dk import measure as m
rec = {}; cur = [None]; _lw0, _br0 = m.line_widths, m.broken
def note(f, text, lines, how, a=None):
    el = f.get('el') or {}; k = '|'.join((cur[0], str(f.get('who')), str(float(f.get('s') or 0)), str(text)))
    rec.setdefault(k, dict(key=el.get('text_key'), how=how, brk=el.get('break'), name=el.get('name'), who=str(f.get('who')), elines=el.get('lines', 1), box=el.get('box'), text=text,
                           lines=[l.replace('\u00a0', ' ') for l in lines], a=a))
def lw(text, style, size, width_pt, weight=None, tracking_em=None, pair_last=False):
    r = _lw0(text, style, size, width_pt, weight, tracking_em, pair_last)
    note(sys._getframe(1).f_locals, text, m.wrap(text, style, size, width_pt, weight, tracking_em, pair_last), None, [style, size, width_pt, dict(weight=weight, tracking_em=tracking_em, pair_last=pair_last), 'lw']); return r
def br(text, style, size, width_pt, how, **kw):
    r = _br0(text, style, size, width_pt, how, **kw)
    note(sys._getframe(1).f_locals, text, [l for l, _ in r[1]], how, [style, size, width_pt, kw]); return r
m.line_widths, m.broken = lw, br
R = m.ROOT + '/'; files = sorted(glob.glob(R + 'layouts/*/*.json')); miss = {}; bad = []
for p in files:
    try:
        cur[0] = p[len(R):]; r = m.fit_layout(p, None, True, quiet=True)
        miss[cur[0]] = sorted([str(float(x['at'])), x['element'], x['what'], x.get('lines_used')] for x in r['misses'])
    except Exception as e: bad.append((cur[0], repr(e)[:160]))
json.dump(dict(files=len(files), rec=rec, miss=miss, bad=bad), open(sys.argv[1], 'w'), ensure_ascii=False)
print(sys.argv[1].split('/')[-1], 'measure', hashlib.md5(open(m.__file__, 'rb').read()).hexdigest(), 'root', m.ROOT, 'files', len(files), 'texts', len(rec),
      'misses', sum(map(len, miss.values())), 'bad', len(bad), bad[:2], flush=True)
