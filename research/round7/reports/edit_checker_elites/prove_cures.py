import json
rows=open('/home/user/workspace/dk_decisions/round7/menu_rows_writer/rows.md',encoding='utf-8').read().split('\n')
cures=json.load(open('/home/user/workspace/dk_decisions/round7/edit_checker_elites/row_cures.json',encoding='utf-8'))
ok=True
for c in cures:
    line=[l for l in rows if l.startswith('| %s |'%c['row'])]
    assert len(line)==1
    n=line[0].count(c['old'])
    new=line[0].replace(c['old'],c['new'])
    four=len(new.split('|'))==6
    clean=all(w not in c['new'] for w in ['\u2014','\u2013','|','scrape','crawl'])
    in_ruling=c['old'] in line[0].split('|')[3]
    print(c['id'],c['row'],'old stands',n,'time(s); in the Ruling cell:',in_ruling,'; four cells after:',four,'; clean:',clean)
    ok=ok and n==1 and four and clean and in_ruling and c['old']!=c['new']
print('ALL HOLD' if ok else 'FAIL', len(cures),'cures')
