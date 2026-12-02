#!/usr/bin/env python3
"""The quote pass of P2C-174 (c), as lead/integrate3/ASSEMBLER-TASK-3.md section 1 (a) orders it.

One rule: quotation marks hold Brandon's own words and nothing else. Any other string given word for
word stands in code marks. The pass goes over the files it is given, line by line, outside code spans
and fenced blocks, and for each pair of quotation marks (straight or curved):
  his                     the string (or the string without its last . , ; :) stands inside one quoted
                          passage of PLAN.md: left as it is.
  short, found            the same, and the string has one or two words (P2C-176 (d)): left as it is and
                          listed with its sentence in <out>/quote_short_found.tsv; the lead reads them and
                          names those that are not his in lead/integrate3/NOT-HIS.tsv (file, line, string),
                          and the pass turns those to code marks ("not his (the lead's list)").
  named his, not found    not found, and the 200 characters before it or the 80 after it on that line
                          name him: left as it is, unless the assembler has read it and written it into
                          quote_decisions.json as not his; then it is converted and listed as
                          "not his (read by the assembler)".
  code marks, two         not found, and the string holds a code mark (P2C-176 (b)): it stands in a code
                          span of two backticks on each side, the inner code marks kept, a space just
                          inside the span where the string begins or ends with a backtick.
  code marks              not found, else: the two marks become code marks; a | inside it in a table row
                          becomes \\|; a space just inside the marks moves outside them.
  needs a words file      not found in PLAN.md, and found in one of the lead's files of his words (--crutch,
                          the final run): left as it is; the pass then changes no file at all and ends 3
                          (the lead's mail of 3:50 PM MT, Dec 1, 2026, point 5: stop and name it).
  odd                     a line with an odd number of quotation marks outside code (or an empty pair):
                          nothing is done by rule; a cure by hand from quote_hand.json is laid before
                          the pass reads the line, and is listed.
It writes <out>/quote_pass.tsv: file, line, the string whole, what was done, the 60 characters before it.
With --prove it changes nothing and ends 1 if a second pass would change anything.
Standard library only.
"""
import argparse, json, pathlib, re, sys

QM = '"\u201c\u201d'
NAMES = ['HIS', 'his words', 'his message', 'his answer', 'his sentence', 'he said', 'he says', 'he wrote', 'Brandon',
         # the same phrases at the head of a sentence (the assembler's widening, said in the report)
         'His words', 'His message', 'His answer', 'His sentence', 'He said', 'He says', 'He wrote']


def norm(t):
    t = (t.replace('\u201c', '"').replace('\u201d', '"').replace('\u2018', "'").replace('\u2019', "'"))
    return re.sub(r'\s+', ' ', t)


def code_mask(line):
    """True for every character that stands inside a code span, the code marks among them."""
    n = len(line); mask = [False] * n; i = 0
    while i < n:
        c = line[i]
        if c == '\\' and i + 1 < n:
            i += 2; continue
        if c != '`':
            i += 1; continue
        j = i
        while j < n and line[j] == '`':
            j += 1
        k = j - i; p = j; close = -1
        while p < n:
            if line[p] == '`':
                q = p
                while q < n and line[q] == '`':
                    q += 1
                if q - p == k:
                    close = p; break
                p = q
            else:
                p += 1
        if close >= 0:
            for x in range(i, close + k):
                mask[x] = True
            i = close + k
        else:
            i = j
    return mask


def is_fence(line):
    s = line.lstrip()
    return s.startswith('```') or s.startswith('~~~')


def uncode(line):
    """The line without the quotation marks that stand inside its code spans."""
    m = code_mask(line)
    return ''.join(c for i, c in enumerate(line) if not (m[i] and c in QM))


def passages(text):
    """The quoted passages of a text as the changed check reads them."""
    out, fence = [], False
    for line in text.split('\n'):
        if is_fence(line):
            fence = not fence; continue
        if fence:
            continue
        out += re.findall(r'"([^"]+)"', norm(uncode(line)))
    return [q.strip() for q in out if q.strip()]


def passages_whole(text):
    """For a trial only: the quoted passages of a file of his words, a passage read over its line ends
    (a message of two paragraphs stands there in one pair of marks; the check reads a quote on one line)."""
    return [q.strip() for q in re.findall(r'"([^"]+)"', norm(text)) if q.strip()]


def found(q, his):
    """The place of the first passage that holds q (or q without its last . , ; :), or -1."""
    short = q.rstrip('.,;:')
    for i, h in enumerate(his):
        if q in h or (short and short in h):
            return i
    return -1


def row_of(rel, line):
    m = re.match(r'\| (LR\d+[a-z]?) \|', line)
    if m:
        return m.group(1)
    m = re.search(r'rulings/(LR\d+)\.md$', rel)
    return m.group(1) if m else ''


def spans(line):
    """The pairs of quotation marks outside code on a line: None if odd or an empty pair."""
    m = code_mask(line)
    qs = [i for i, c in enumerate(line) if c in QM and not m[i]]
    if len(qs) % 2:
        return None, len(qs), m
    pairs = [(qs[i], qs[i + 1]) for i in range(0, len(qs), 2)]
    if any(b == a + 1 or not line[a + 1:b].strip() for a, b in pairs) or any(i and line[i - 1] == '\\' for i in qs):
        return None, len(qs), m
    return pairs, len(qs), m


def sentence_of(line, a, b):
    """The sentence a string stands in: from the end of the sentence or the cell before it to the end of its own."""
    i = max(line.rfind('. ', 0, a) + 2 if line.rfind('. ', 0, a) >= 0 else 0, line.rfind('| ', 0, a) + 2 if line.rfind('| ', 0, a) >= 0 else 0)
    ends = [x for x in (line.find('. ', b), line.find(' |', b)) if x >= 0]
    j = min(ends) + 1 if ends else len(line)
    return line[i:j].strip()


def to_code(s, table):
    """A string in code marks: one backtick a side, or two where it holds a code mark. None if it cannot stand."""
    inner = s.strip()
    lead = s[:len(s) - len(s.lstrip())]; trail = s[len(s.rstrip()):]
    if table:
        inner = re.sub(r'(?<!\\)\|', r'\\|', inner)
    if '`' not in inner:
        return lead + '`' + inner + '`' + trail, 'code marks'
    if '``' in inner:
        return None, ''
    return lead + '``' + (' ' if inner.startswith('`') else '') + inner + (' ' if inner.endswith('`') else '') + '``' + trail, 'code marks, two'


LEFT = ('his', 'short, found', 'named his, not found', 'needs a words file')


def do_line(rel, no, line, his, notmine, rows, counts, src=None, nothis=None, shorts=None, crutch=None):
    """One line. Returns the new line."""
    pairs, nq, m = spans(line)
    row = row_of(rel, line)
    if nq == 0:
        return line
    if pairs is None:
        rows.append((rel, no, line.strip()[:400], 'odd (%d marks outside code): nothing done' % nq, '', row))
        counts['odd'] = counts.get('odd', 0) + 1
        return line
    table = line.lstrip().startswith('|')
    out, last, plan, cannot = [], 0, [], False
    for a, b in pairs:
        s = line[a + 1:b]
        q = norm(''.join(c for i, c in enumerate(line[a + 1:b], a + 1) if not (m[i] and c in QM))).strip()
        before60 = line[max(0, a - 60):a]
        fi = found(q, his)
        where = ''
        new, act = to_code(s, table)
        if new is None:
            cannot = True; new = line[a:b + 1]
        if fi >= 0:
            where = src[fi] if src else ''
            if len(q.split()) <= 2:
                if nothis is not None and nothis.take(rel, no, q, norm(sentence_of(line, a, b)).strip()):
                    kind = "not his (the lead's list), " + act
                else:
                    kind = 'short, found'; new = line[a:b + 1]
                    if shorts is not None:
                        shorts.append((rel, no, s, sentence_of(line, a, b), row))
            else:
                kind = 'his'; new = line[a:b + 1]
        else:
            near = line[max(0, a - 200):a] + '\x00' + line[b + 1:b + 81]
            named = any(n in near for n in NAMES)
            read = (rel, row, q) in notmine
            ci = found(q, crutch[0]) if (crutch and not read) else -1
            if ci >= 0:
                kind = 'needs a words file'; new = line[a:b + 1]; where = crutch[1][ci]
            elif named and not read:
                kind = 'named his, not found'; new = line[a:b + 1]
            else:
                kind = ('not his (read by the assembler), ' + act) if named else act
        out.append(line[last:a]); out.append(new); last = b + 1
        plan.append((s, kind, before60, new, where))
    out.append(line[last:])
    newline = ''.join(out)
    changed = [p for p in plan if p[1] not in LEFT]
    if cannot and changed:
        rows.append((rel, no, line.strip()[:400], 'odd (a string holds two code marks side by side): nothing done', '', row))
        counts['odd'] = counts.get('odd', 0) + 1
        return line
    if changed:
        # The proof on the line itself: read again, it holds only the strings that were left, and every
        # converted string is one code span.
        p2, nq2, m2 = spans(newline)
        left = [p[0] for p in plan if p[1] in LEFT]
        ok = p2 is not None and [newline[a + 1:b] for a, b in p2] == left
        if ok:
            pos = 0
            for s, kind, _, new, _w in plan:
                i = newline.find(new, pos)
                if i < 0:
                    ok = False; break
                if kind not in LEFT:
                    j = i + new.index('`'); k = i + new.rindex('`')
                    if not (all(m2[j:k + 1]) and (j == 0 or not m2[j - 1]) and (k + 1 >= len(newline) or not m2[k + 1])
                            and (j == 0 or newline[j - 1] != '`') and (k + 1 >= len(newline) or newline[k + 1] != '`')):
                        ok = False; break
                pos = i + len(new)
        if not ok:
            rows.append((rel, no, line.strip()[:400], 'odd (the code marks would not stand as written): nothing done', '', row))
            counts['odd'] = counts.get('odd', 0) + 1
            return line
    for s, kind, before60, new, where in plan:
        rows.append((rel, no, s, kind, before60, row, where))
        counts[kind] = counts.get(kind, 0) + 1
    return newline


class NotHis:
    """The lead's list (file, line at the trial, string, sentence, why). A row is taken at its line, by
    string and sentence. Where its line has moved it is taken by file, string and sentence (the lead's
    mail of 3:50 PM MT, Dec 1, 2026, point 2); the pass says which it took so, and lists every row that
    meets no short found string."""
    def __init__(self, path):
        self.rows, self.used, self.loose, self.go = [], set(), [], set()
        if path and pathlib.Path(path).is_file():
            for l in pathlib.Path(path).read_text(encoding='utf-8').split('\n'):
                c = l.split('\t')
                if len(c) >= 4 and c[1].strip().isdigit():
                    self.rows.append((c[0].strip(), int(c[1]), norm(c[2]).strip(), norm(c[3]).strip()))

    def resolve(self, rel, occ):
        """occ: the (line, string, sentence) of every short found string of a file."""
        left = list(occ)
        for i, r in enumerate(self.rows):
            if r[0] == rel and r[1:] in left:
                self.used.add(i); self.go.add((rel,) + r[1:]); left.remove(r[1:])
        for i, r in enumerate(self.rows):
            if r[0] != rel or i in self.used:
                continue
            have = [o for o in left if o[1:] == r[2:]]
            if have:
                o = have[0]
                self.used.add(i); self.go.add((rel,) + o); left.remove(o); self.loose.append((rel, r[1], o[0], r[2]))

    def take(self, rel, no, q, sentence):
        return (rel, no, q, sentence) in self.go

    def unused(self):
        return [self.rows[i][:3] for i in range(len(self.rows)) if i not in self.used]


def do_file(rel, text, his, notmine, rows, counts, src, nothis, shorts, crutch=None):
    lines = text.split('\n'); fence = False
    for i, line in enumerate(lines):
        if is_fence(line):
            fence = not fence; continue
        if fence:
            continue
        lines[i] = do_line(rel, i + 1, line, his, notmine, rows, counts, src, nothis, shorts, crutch)
    return '\n'.join(lines)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--plan', default='PLAN.md')
    ap.add_argument('--his-extra', nargs='*', default=[], help='for a trial only: files read as if PLAN.md held their quoted passages')
    ap.add_argument('--his-extra-lines', nargs='*', default=[], help='files read as PLAN.md is read, a quote on one line (an assembled copy of PLAN.md)')
    ap.add_argument('--crutch', nargs='*', default=[], help="the final run: the lead's files of his words; a string found there and not in PLAN.md stops the pass")
    ap.add_argument('--decisions', default='')
    ap.add_argument('--hand', default='')
    ap.add_argument('--not-his', default='', help="the lead's list of short strings that are found and are not his (file, line, string)")
    ap.add_argument('--closed', nargs='*', default=[], help='files the pass lists and does not change (the store plan, closed by its checker)')
    ap.add_argument('--prove', action='store_true')
    ap.add_argument('--dry', action='store_true', help='write the list, change no file')
    ap.add_argument('files', nargs='+')
    A = ap.parse_args()
    root = pathlib.Path(A.root); out = pathlib.Path(A.out); out.mkdir(parents=True, exist_ok=True)
    his = passages((root / A.plan).read_text(encoding='utf-8'))
    src = [A.plan] * len(his)
    for f in A.his_extra_lines:
        more = passages(pathlib.Path(f).read_text(encoding='utf-8'))
        his += more; src += ['a plan record: ' + pathlib.Path(f).name] * len(more)
    for f in A.his_extra:
        more = passages_whole(pathlib.Path(f).read_text(encoding='utf-8'))
        his += more; src += ['trial: ' + pathlib.Path(f).name + ': ' + q[:40] for q in more]
    crutch = None
    if A.crutch:
        cq, cs = [], []
        for f in A.crutch:
            more = passages_whole(pathlib.Path(f).read_text(encoding='utf-8'))
            cq += more; cs += [pathlib.Path(f).name] * len(more)
        crutch = (cq, cs)
    notmine = set()
    if A.decisions and pathlib.Path(A.decisions).is_file():
        for d in json.load(open(A.decisions, encoding='utf-8')):
            notmine.add((d['file'], d.get('row', ''), d['string']))
    hand = json.load(open(A.hand, encoding='utf-8')) if A.hand and pathlib.Path(A.hand).is_file() else []
    nothis = NotHis(A.not_his)
    shorts = []
    rows, counts, byfile, changed_files, writes = [], {}, {}, 0, []
    for rel in A.files:
        if rel == A.plan:
            continue
        p = root / rel
        text = p.read_text(encoding='utf-8')
        c0 = dict(counts)
        # the cures by hand, before the pass reads the file
        for h in hand:
            if h['file'] != rel:
                continue
            n = text.count(h['old'])
            if n == 1:
                no = text.count('\n', 0, text.index(h['old'])) + 1
                text = text.replace(h['old'], h['new'])
                rows.append((rel, no, h['old'], 'odd, cured by hand: becomes ' + h['new'] + ' (' + h['why'] + ')', '', h.get('row', '')))
                counts['odd, cured by hand'] = counts.get('odd, cured by hand', 0) + 1
            elif not (n == 0 and h['new'] in text):
                rows.append((rel, 0, h['old'], 'odd, the cure by hand was not laid: its words stand %d times' % n, '', h.get('row', '')))
                counts['odd, cure not laid'] = counts.get('odd, cure not laid', 0) + 1
        if nothis.rows:
            pre = []
            do_file(rel, text, his, notmine, [], {}, src, None, pre)
            nothis.resolve(rel, [(r[1], norm(r[2]).strip(), norm(r[3]).strip()) for r in pre])
        n0 = len(rows)
        new = do_file(rel, text, his, notmine, rows, counts, src, nothis, shorts, crutch)
        if rel in A.closed:
            # A closed file: everything the pass would turn is listed and nothing is changed.
            for k in range(n0, len(rows)):
                r = rows[k]
                if r[3] not in LEFT:
                    counts[r[3]] -= 1
                    if not counts[r[3]]: del counts[r[3]]
                    rows[k] = r[:3] + ('closed file, not turned (the pass would: %s)' % r[3],) + r[4:]
                    counts['closed file, not turned'] = counts.get('closed file, not turned', 0) + 1
            new = text
        byfile[rel] = {k: counts.get(k, 0) - c0.get(k, 0) for k in counts if counts.get(k, 0) - c0.get(k, 0)}
        if new != p.read_text(encoding='utf-8'):
            changed_files += 1
            writes.append((p, new))
    need = counts.get('needs a words file', 0)
    if not A.prove and not A.dry and not need:
        for p, new in writes:
            p.write_text(new, encoding='utf-8')
    doing = sum(n for k, n in counts.items() if k not in LEFT + ('odd', 'closed file, not turned'))
    if A.prove:
        print('   the pass run again on its own result: %d files would change, %d strings would be changed' % (changed_files, doing))
        return 1 if (changed_files or doing) else 0
    clean = lambda s: str(s).replace('\t', ' ').replace('\n', ' ')
    with open(out / 'quote_pass.tsv', 'w', encoding='utf-8') as f:
        f.write('file\tline\tthe string whole\twhat was done\tthe 60 characters before it\n')
        for r in rows:
            f.write('\t'.join(clean(x) for x in r[:5]) + '\n')
    with open(out / 'quote_short_found.tsv', 'w', encoding='utf-8') as f:
        f.write('file\tline\tstring\tsentence\n')
        for r in shorts:
            f.write('\t'.join(clean(x) for x in r[:4]) + '\n')
    unused = nothis.unused()
    for u in unused:
        print("   NOT-HIS.tsv: no short found string for %s line %s: %s" % u)
    json.dump(dict(counts=counts, byfile=byfile, not_his_unused=unused, not_his_by_string=nothis.loose, files=len([x for x in A.files if x != A.plan]), changed_files=changed_files,
                   his_passages=len(his), rows=[dict(file=r[0], line=r[1], string=r[2], done=r[3], before=r[4], row=r[5], found_in=(r[6] if len(r) > 6 else '')) for r in rows]),
              open(out / 'quote_pass.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if need:
        print("   STOPPED: %d strings are not found in PLAN.md and are found in the lead's files of his words; no file is changed by the pass:" % need)
        for r in rows:
            if r[3] == 'needs a words file':
                print('   %s line %s (%s), found in %s: "%s"' % (r[0], r[1], r[5] or 'no row', r[6], r[2]))
    if counts.get('closed file, not turned'):
        print('   STOPPED ON A CLOSED FILE: %d strings of %s would be turned; nothing is changed there, they are listed' % (counts['closed file, not turned'], ', '.join(A.closed)))
    print('   the quote pass over %d files: %s; %d files changed' % (len([x for x in A.files if x != A.plan]), ', '.join('%s %d' % (k, counts[k]) for k in sorted(counts)), changed_files))
    return 3 if need else 0


if __name__ == '__main__':
    sys.exit(main())
