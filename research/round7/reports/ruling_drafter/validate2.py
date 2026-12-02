import re,glob
L='/home/user/workspace/dk_decisions/round7/lead/'
t=open(L+'drafts/P2C-194-part1.md').read()
src=''
for f in [L+'mail/p193/NOTES.md']+glob.glob(L+'mail/p196/*.txt')+glob.glob('in_collator_*.txt')+glob.glob(L+'mail/p195/reads/*')+glob.glob(L+'mail/in/REF-CHAT-mail[34][0-9]*')+glob.glob(L+'mail/TO-REF-CHAT-mail2[3-9]*')+glob.glob(L+'mail/TO-REF-CHAT-mail30*')+[L+'mail/p194/TO-LIB-stamp24.txt',L+'farm/r3/SNAPSHOT.txt',L+'farm/r3/RECEIVED.tsv',L+'integrate3/rulings_out/P2C-193.md',L+'drafts/P2C-194-LETTERS.md']:
    src+=open(f,errors='replace').read()
for ln in t.split('\n'):
    if not ln: continue
    let=re.match(r'- \((\w+)\)',ln).group(1)
    marks=[(m.start(),int(m.group(1))) for m in re.finditer(r'(?<=[.)]) \((\d+)\) (?=\S)',ln)]
    exp=1; odd=[]
    for pos,n in marks:
        if n==exp: exp+=1
        else: odd.append((n,ln[max(0,pos-50):pos+40]))
    for o in odd: print('ODD',let,o)
    nums=set(re.findall(r'(?<![\w.:])\d[\d,]*\.\d+|(?<![\w.:,])\d{1,3}(?:,\d{3})+|(?<![\w.:,-])\d{3,}(?![\w:])',ln))
    miss=[n for n in nums if n not in src]
    if miss: print('NUM not in src',let,sorted(miss))
    # times
    for tm in set(re.findall(r'\d{1,2}:\d\d(?::\d\d)? [AP]M',ln)):
        if tm not in src: print('TIME not in src',let,tm)
