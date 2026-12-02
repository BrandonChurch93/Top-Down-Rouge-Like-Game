#!/usr/bin/env python3
"""check_pages.py <folder> <outdir>: checker one, point 5. The rate facts and the ElevenLabs rules against the pages.
Reads the text copies of the pages kept in pages/ (made today by scripts/fetch_pages.sh, which reads public pages
only: no API address, no key, no credit). Two kinds of check:
 words: every passage in code marks that SOUND.md gives as a page's words (taken from plan_words.tsv of the same outdir,
        sections 3, 5, 7, 9, 10) is looked up on the page named beside it;
 fact:  the figures and rules that SOUND.md states from a page without code marks, each as a pattern of my own on the page.
Verdicts: agree / differ (with the page's words) / could not read. Writes pages.tsv. Checker's own script."""
import sys, os, re, csv, collections
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sections import load_md, sections
folder, outdir = sys.argv[1], sys.argv[2]
PAGES = os.path.join(HERE, '..', 'pages')
def fname(u):
    return re.sub(r'[^A-Za-z0-9._-]', '_', re.sub(r'^https?://', '', u))[:120]
def norm(s):
    for a, b in (('\u2019', "'"), ('\u2018', "'"), ('\u201c', '"'), ('\u201d', '"'), ('\u2013', '-'), ('\u2014', '-'), ('\u2212', '-'), ('\u00a0', ' '), ('\\u003e', '>'), ('\\u003c', '<')):
        s = s.replace(a, b)
    s = re.sub(r'\s+', ' ', s)
    s = re.sub(r' ([,.;:)])', r'\1', s)
    return s
_pc = {}
log = {}
lp = os.path.join(PAGES, 'fetch_log.tsv')
if os.path.isfile(lp):
    for r in csv.DictReader(open(lp, encoding='utf-8'), delimiter='\t'):
        log[r['url']] = r
def page(u):
    """-> (body text, script data text, how read) ; body '' if the page could not be read"""
    if u in _pc:
        return _pc[u]
    base = os.path.join(PAGES, fname(u))
    body = data = ''; how = 'not fetched'
    if os.path.isfile(base + '.txt'):
        t = open(base + '.txt', encoding='utf-8', errors='replace').read()
        body, _, data = t.partition('\n=====SCRIPT DATA=====\n')
        how = 'curl, http %s, %s MT' % (log.get(u, {}).get('http', '?'), log.get(u, {}).get('read_at_MT', '?'))
        if len(body) < 3000:
            body = ''     # a page drawn by script: curl got no text
    if not body and os.path.isfile(base + '.reader.txt'):
        body = open(base + '.reader.txt', encoding='utf-8').read(); data = ''
        how = 'page reader (curl gets no text): ' + body.split('\n')[0][:150]
    _pc[u] = (norm(body), norm(data), how)
    return _pc[u]
def near(text, q, width=260):
    """the page's words nearest to q: the place where the longest run of q's first or last words stands"""
    w = q.split()
    for n in range(min(len(w), 8), 1, -1):
        for cand in (' '.join(w[:n]), ' '.join(w[-n:]), ' '.join(w[len(w) // 2 - n // 2:len(w) // 2 - n // 2 + n])):
            k = text.lower().find(cand.lower())
            if k >= 0:
                a = max(0, k - 60); return text[a:a + width + len(q)]
    return ''
lines = load_md(folder); secs = sections(lines)
def sec_of(n):
    k0 = ''
    for k, t, i, j in secs:
        if i <= n <= j:
            k0 = k
    return k0
rows = []
IN_SCOPE = ('3', '5', '7', '9', '10')
# ---- words
pw = os.path.join(outdir, 'plan_words.tsv')
if not os.path.isfile(pw):
    sys.exit('run check_planwords.py first: it lists the passages that are a page\'s words')
all_urls = sorted({r['url'] for r in log.values()})
for r in csv.DictReader(open(pw, encoding='utf-8'), delimiter='\t'):
    if r['verdict'] != 'words of a page':
        continue
    if not r['section'].startswith(IN_SCOPE):
        rows.append((r['section'], r['line'], r['found_at'], 'words', r['passage_first_300'], 'not checked', '', 'section 4 is the practice of other games: not in checker one\'s points; page not fetched'))
        continue
    n = int(r['line']); ln = lines[n - 1]
    m = re.search(r'`(' + re.escape(r['passage_first_300'][:60]) + r'[^`]*)`', ln)
    q = norm(m.group(1) if m else r['passage_first_300'])
    u = r['found_at']
    line_urls = [x.rstrip('.,;') for x in re.findall(r'https?://[^)\s|`]+', ln)]
    body, data, how = page(u)
    verdict = ''; words = ''; note = how
    def has(t, q):
        if q in t:
            return 'exact'
        if q.lower() in t.lower():
            return 'but for capitals'
        return ''
    h = has(body, q) or (has(data, q) and 'in the page data')
    if h:
        verdict = 'agree'; words = q[:300]
        if h != 'exact':
            note += '; ' + h
    else:
        # on another page cited in the same line, or on any other page read today
        other = [x for x in line_urls if x != u and (has(page(x)[0], q) or has(page(x)[1], q))]
        anyp = [x for x in all_urls if x != u and x not in other and (has(page(x)[0], q) or has(page(x)[1], q))]
        if not body and not data:
            verdict = 'could not read'
        elif other:
            verdict = 'agree'; words = q[:300]; note += '; the words stand on the other page cited in the same line: ' + other[0]
        elif anyp:
            verdict = 'differ'; words = 'not on the page cited; the words stand on ' + anyp[0]
        else:
            verdict = 'differ'; words = near(body, q) or near(data, q) or 'no like words found on the page'
    rows.append((r['section'], n, u, 'words', q[:300], verdict, words[:420], note))
# ---- facts: (id, pattern that finds the claim in SOUND.md, page, pattern on the page, what is claimed, kind)
#      kind 'has': the page pattern must stand; 'lacks': it must not stand in the page body
E = 'https://elevenlabs.io'
API = E + '/docs/api-reference/text-to-sound-effects/convert'
CAP = E + '/docs/overview/capabilities/sound-effects'
GUIDE = E + '/docs/eleven-creative/playground/sound-effects'
FACTS = [
 ('5.1 commercial use, no royalty', r'may be used in commercial projects with no royalty', E + '/sound-effects', r'Royalty free.{0,60}no licensing fees or royalties', 'has'),
 ('5.1 commercial use on a paid plan', r'may be used in commercial projects with no royalty', E + '/terms-of-use', r'Paid User.{0,20}you may use the Services for commercial purposes', 'has'),
 ('5.1 the page names video games', r'the page names video games', E + '/sound-effects', r'video games', 'has'),
 ('5.1 not on the Free plan', r'sounds made on the Free plan may not', E + '/terms-of-use', r'Free User.{0,40}you may only use the Services for non-commercial purposes', 'has'),
 ('5.1 not on the Free plan (the price table)', r'sounds made on the Free plan may not', E + '/sound-effects', r'Personal use only', 'has'),
 ('5.1 the licence lasts after the plan ends', r'lasts after the plan ends', E + '/sound-effects', r'Rights survive cancellation', 'has'),
 ('5.1 the older model is removed on March 1, 2027', r'removed on March 1, 2027', CAP, r'eleven_text_to_sound_v2 model is deprecated and will be removed on March 1, 2027', 'has'),
 ('5.1 the older model is still the default of the API', r'older model is still the API.s default', API, r'model_id enum Optional Defaults to eleven_text_to_sound_v2', 'has'),
 ('5.1 the model named eleven_text_to_sound_v3 is allowed', r'eleven_text_to_sound_v3', API, r'Allowed values ?: eleven_text_to_sound_v2 eleven_text_to_sound_v3', 'has'),
 ('5.1 at most 30 s and at least 0.5 s by the API page', r'at most 30 seconds long and, by the API page, at least 0\.5 seconds', API, r'Must be at least 0\.5 and at most 30', 'has'),
 ('5.1 a description is at most 450 characters in the web app', r'at most 450 characters in the web app', GUIDE, r'maximum length of 450 characters for your prompt', 'has'),
 ('5.1 no field for what to leave out', r'no field for what to leave out', API, r'negative', 'lacks'),
 ('3 and 9.1: 40 credits a second with the length set', r'40 credits for a second|sfx_credits_per_second_set_length \| 40', E + '/pricing', r'Sound Effects use 200 per generation or 40 per second with manual duration', 'has'),
 ('9.1 the same rate on the capability page', r'sfx_credits_per_second_set_length \| 40', CAP, r'Cost: 40 credits per second when duration is specified', 'has'),
 ('9.1 the web app makes four sounds for one click', r'web app makes four sounds for one click', GUIDE, r'Four sound effects will be created each time', 'has'),
 ('9.1 the API returns one sound for one request', r'API returns one sound for one request', API, r'Response The generated sound effect audio', 'has'),
 ('9.1 API price page: sound effects $0.12 a minute', r'\$0\.12', E + '/pricing/api', r'Sound Effects Audio Generation \$0\.12 Price per minute', 'has'),
 ('9.1 the outside test was on another account (a Free plan key)', r'One outside test of the API on another account', 'https://ranthis.com/guides/elevenlabs-sound-effects', r'Free plan (API )?key', 'has'),
 ('9.1 credits are shared by every product on the account', r'credits are shared by every ElevenLabs product', E + '/pricing', r'Credits are shared across all products', 'has'),
 ('9.1 a take thrown away costs the same', r'a take that is thrown away costs the same as one that is kept', E + '/pricing', r'Credits are charged per generation and not per download', 'has'),
 ('9.1 no page promises credits back', r'no page promises credits back', E + '/terms-of-use', r'All sales are final\. We may offer refunds at our sole discretion', 'has'),
 ('9.4 music minutes a month: Starter 17, Creator 62, Pro 304', r'Starter allows 17 minutes a month, Creator 62, Pro 304', E + '/music-terms', r'Monthly Generation Limit 11 minutes 17 minutes 62 minutes 304 minutes', 'has'),
 ('9.4 Indie Game: under 500,000 dollars since release', r'under 500,000 dollars since release', E + '/music-terms', r'revenue of less than \$500,000 since its first commercial release', 'has'),
 ('9.4 Indie Game: publisher under 1,000,000 dollars a year', r'publisher under 1,000,000 dollars a year', E + '/music-terms', r'less than \$1,000,000 in its most recently completed financial year', 'has'),
 ('9.4 music plans from Free to Pro are for individual use only', r'Free to Pro are for individual use only', E + '/music-terms', r'(For Individual Use Only ){4}', 'has'),
 ('10.1 the reply carries the header character-cost', r'the header `character-cost`', API, r'Response headers character-cost', 'has'),
 ('10.3 the API has no seed', r'the API has no seed', API, r'\bseed\b', 'lacks'),
 ('5.8 an audio element keeps playing when the switch is on silent', r'an element keeps playing when the switch is on silent', 'https://bugs.webkit.org/show_bug.cgi?id=237322', r'Play an <audio> or <video> element\. Both are audible', 'has'),
 ('5.8 MP3 plays in every browser', r'MP3 plays in every browser', 'https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs', r'MP3 \(MPEG-1 Audio Layer III\) is supported by all major browsers', 'has'),
 ('5.8 the audio engine starts suspended until a touch', r'starts `suspended` until a touch', 'https://developer.chrome.com/blog/autoplay/', r'created in the "suspended" state, and you will need to call resume\(\) after the user gesture', 'has'),
 ('5.8 the ambient kind lets the player\'s own music play', r'of the `ambient` kind', 'https://developer.apple.com/design/human-interface-guidelines/playing-audio', r'Ambient \| .{0,220}Responds to the silence switch\. Mixes with other sounds', 'has'),
]
def find_claim(rx):
    for n, ln in enumerate(lines, 1):
        if re.search(rx, ln) and sec_of(n).startswith(IN_SCOPE):
            return n
    return 0
for name, crx, u, prx, kind in FACTS:
    n = find_claim(crx)
    if not n:
        rows.append(('', '', u, 'fact', name, 'claim not found in this build', '', 'the sentence was reworded or dropped; pattern: ' + crx)); continue
    body, data, how = page(u)
    if not body and not data:
        rows.append((sec_of(n), n, u, 'fact', name, 'could not read', '', how)); continue
    m = re.search(prx, body, re.I) or (kind == 'has' and re.search(prx, data, re.I))
    if kind == 'has':
        if m:
            a = max(0, m.start() - 40)
            src = body if re.search(prx, body, re.I) else data
            rows.append((sec_of(n), n, u, 'fact', name, 'agree', src[a:m.end() + 60][:420], how))
        else:
            key = re.sub(r'\\(.)', r'\1', re.sub(r'\.\{\d+,\d+\}|\(\?[^)]*\)|[()?]', ' ', prx))
            rows.append((sec_of(n), n, u, 'fact', name, 'differ', near(body, key) or 'no like words found on the page', how))
    else:
        if m:
            a = max(0, m.start() - 120)
            rows.append((sec_of(n), n, u, 'fact', name, 'differ', body[a:m.end() + 160][:420], how + '; the page does have the word'))
        else:
            rows.append((sec_of(n), n, u, 'fact', name, 'agree', 'the word %s does not stand in the text of the page' % prx.replace('\\b', ''), how))
# ---- the plan table of 9.5: every row against the pricing page, read from the table itself
pb, pd_, phow = page(E + '/pricing')
for n, ln in enumerate(lines, 1):
    if sec_of(n) != '9.5':
        continue
    m = re.match(r'\| (Starter|Creator|Pro|Scale|Business) \| \$(\d+) \| ([\d,]+) \|', ln)
    if not m:
        continue
    plan, price, cred = m.groups()
    name = '9.5 plan %s: $%s a month, %s credits a month' % (plan, price, cred)
    ok = re.search(r'%s (is )?\$%s (per month )?with %s\b' % (plan, price, cred), pb) or re.search(r'%s \(\$%s per month, %s credits\)' % (plan, price, cred), pb)
    if not pb:
        rows.append(('9.5', n, E + '/pricing', 'fact', name, 'could not read', '', phow))
    elif ok:
        rows.append(('9.5', n, E + '/pricing', 'fact', name, 'agree', pb[max(0, ok.start() - 30):ok.end() + 30], phow))
    else:
        k = re.search(r'%s (is )?\$\d+ (per month )?with [\d,]+' % plan, pb)
        rows.append(('9.5', n, E + '/pricing', 'fact', name, 'differ', k.group(0) if k else 'no line for this plan found', phow))
os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ')
with open(os.path.join(outdir, 'pages.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('section\tline\tpage\tkind\tclaim\tverdict\tpage_words\thow_read\n')
    for r in rows:
        fh.write('\t'.join(cl(x) for x in r) + '\n')
vc = collections.Counter((r[3], r[5]) for r in rows)
print('page checks: %d' % len(rows))
for kx, v in sorted(vc.items()):
    print('  %-6s %-32s %d' % (kx[0], kx[1], v))
for r in rows:
    if r[5] not in ('agree', 'not checked'):
        print(('  %s line %s | %s | %s | %s | page: %s | %s' % (r[0], r[1], r[5], r[2], r[4][:110], r[6][:260], r[7][:60]))[:640])
