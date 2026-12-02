import csv,hashlib,re,os,unicodedata,json,collections
def key(u): return hashlib.md5(u.encode()).hexdigest()[:12]
def norm(s):
    s=unicodedata.normalize('NFKC',s).lower().replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"')
    s=re.sub(r'[^a-z0-9%$.]+',' ',s); return re.sub(r'\s+',' ',s).strip()
def page(u):
    out=''
    for x in u.split(' ; '):
        for ext in ('.txt','.raw'):
            p='pages/'+key(x.strip())+ext
            if os.path.exists(p): out+=' '+open(p,errors='replace').read()
    return out
rows=list(csv.DictReader(open('snap/claims_used.tsv'),delimiter='\t',quoting=csv.QUOTE_NONE))
OV=[ # (link substring, claim substring or '', verdict)
('perplexity.ai/hub/legal','owns the output','PASS (opened with the fetch tool, fresh; page last updated August 3, 2026). The page\'s sentence in full: "As between Perplexity and Customer, and to the extent permitted by applicable law, Customer (i) retains all ownership rights in Input and (ii) owns all Output." The lead-in is left out of the quote.'),
('perplexity.ai/hub/legal','business purposes','PASS (fetch tool, fresh): "use the Services for Customer’s business purposes".'),
('perplexity.ai/help-center','','PASS (fetch tool, fresh; page last modified November 22, 2026). The next sentence on the page is not carried: "Users on Enterprise Pro and Enterprise Max plans can use images generated with Perplexity for commercial purposes."'),
('reddit.com','','NOT OPENED: direct fetch answered 403 twice; the fetch tool refused (robots rule). Not checked.'),
('developer.apple.com/forums/thread/823061','','PASS (fetch tool, fresh): "exceeded mem limit: ActiveHard 2048 MB (fatal)", iPhone 17 Pro with 12 GB.'),
('screenshot-specifications','required is the 6.9','FAIL. The page today has no "6.9\\" Display" label and no "one to ten". Its words: "You must include at least one screenshot and can upload up to 10 screenshots per device size"; "Required device sizes ... iPhone: At least one screenshot for iPhone with Dynamic Island (medium display)." That display is 1179 x 2556 or 1206 x 2622 px. The table also says of iPhone with Face ID (large display): "Required if app runs on iPhone and screenshots for iPhone with Dynamic Island (large display) aren\'t provided". See fault A1.'),
('screenshot-specifications','accepted but not required','FAIL. By the page\'s "Required device sizes" paragraph 1179 x 2556 px (iPhone with Dynamic Island, medium display) is the required iPhone size. The note under that row reads: "If screenshots with the accepted sizes aren\'t provided, scaled screenshots for iPhone with Face ID (large display) are used." See fault A1.'),
('answer/188189','unrated apps may be removed','FAIL. The words "Unrated apps also may be removed from Google Play." are not on the page today. The page says: "Misrepresentation of your app’s content may result in its removal or suspension." and "Google Play will remove apps and games with the \\"Refused classification\\" designation in the applicable territory only."'),
('answer/9859152','30 characters','WRONG LINK. No length limit is on this page. "Your app title must be 30 characters or less" is on answer/9898842; "80 character limit" is on answer/9866151; "4,000" was found on none of the three Google pages the claims file names.'),
('steamcommunity.com','','PASS (in the page\'s data): "the Steam version is fully moving to a new engine".'),
('tmdn.org','','NOT OPENED (502 twice). The claim is an UNKNOWN.'),
('tmsearch.uspto.gov','','NOT RERUN: the page is a search form; the researcher\'s eight searches were not repeated by me.'),
('store.steampowered.com/search','','NOT RERUN: a search result of the researcher; not repeated by me.'),
('play.google.com/store/search','','NOT RERUN: a search result of the researcher; not repeated by me.'),
('itch.io/search','','NOT RERUN: a search result of the researcher; not repeated by me.'),
('registry.npmjs.org','','NOT RERUN in full; see the note under the table (admob dist-tags read by me).'),
]
seen=collections.OrderedDict()
for i,r in enumerate(rows,2):
    u=(r['link'] or '').strip(); 
    if not u: continue
    k=(u,r['claim'])
    if k in seen: seen[k]['sec'].add(r['section']); continue
    pw=r['page_words'] or ''; t=norm(page(u)); w=norm(pw).split()
    if len(t)<400: st='NOT OPENED by direct fetch'
    elif r['label']=='UNKNOWN': st='UNKNOWN claim: an absence; the page opened, the absence was not proved again by me'
    elif norm(pw) and norm(pw) in t: st='PASS (the claim file\'s page words stand on the page today)'
    else:
        sh=[' '.join(w[j:j+4]) for j in range(max(1,len(w)-3))]
        f=sum(1 for s in sh if s in t)/len(sh)
        if f>=0.8: st='PASS (joined passages; %d%% of the word runs stand)'%round(f*100)
        elif f>=0.4: st='PASS IN PART (joined passages or a summary; %d%% of the word runs stand)'%round(f*100)
        elif r['label']=='MEASURED': st='MEASURED by a researcher: the note is not page text; not repeated by me'
        else: st='NOT FOUND word for word (%d%%)'%round(f*100)
    for a,b,v in OV:
        if a in u and (b=='' or b.lower() in r['claim'].lower()): st=v; break
    seen[k]={'sec':{r['section']},'label':r['label'],'st':st,'claim':r['claim']}
with open('links_table.md','w') as f:
    f.write('| Link | Section | Label | What was claimed | Result today |\n|---|---|---|---|---|\n')
    for (u,c),v in seen.items():
        f.write('| %s | %s | %s | %s | %s |\n'%(' ; '.join('<%s>'%x.strip() for x in u.split(' ; ')),','.join(sorted(v['sec'],key=int)),v['label'],c.replace('|','/'),v['st'].replace('|','/')))
cnt=collections.Counter(re.split(r'[ (:.]',v['st'])[0]+' '+(re.split(r'[ (:.]',v['st'])+[''])[1] for v in seen.values())
print(len(seen),cnt)
# links in STORES not in claims file
s=set(re.findall(r'https?://[^) >"`\]]+',open('snap/STORES.md').read()))
cl=set(); [cl.update(x.strip() for x in (r['link'] or '').split(' ; ') if x.strip()) for r in rows]
print('STORES links not in claims:',sorted(s-cl)); print('claims links not in STORES:',len(cl-s))
for (u,c),v in seen.items():
    if v['st'].startswith(('NOT FOUND','PASS IN PART','NOT OPENED by')): print(v['st'][:28],'|',u[-70:],'|',c[:90])
