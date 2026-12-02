import glob,os,re
C='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
def r6(s,size):
    return f'{C}Rouge lite Game - Round 6 {s} - Clean - {size}.webp'
R={
'UI67m1':r6('UI67-3_m1_c','794x1722'),'UI67m2':r6('UI67-3_m2_c','794x1722'),'UI67m3':r6('UI67-3_m3_c take 2','794x1722'),
'UI68m1':r6('UI68-3_m1_c take 4','794x1722'),'UI68m2':r6('UI68-3_m2_c take 2','794x1722'),'UI68m3':r6('UI68-3_m3_c take 2','794x1722'),'UI68m4':r6('UI68-3_m4_c take 2','793x1722'),
**{f'UI69m{i}':r6(f'UI69-3_m{i}_c take 2','794x1741') for i in range(1,9)},
**{f'UI71m{i}':f'/tmp/land_view_ref/UI71-3_m{i}_c.webp' for i in range(1,5)},
'UI73m1':r6('UI73-3_m1 take 2','934x1684'),'UI73m2':r6('UI73-3_m2 take 2','852x1846'),
'UI74m1':r6('UI74-3_m1 take 2','902x1744'),'UI74m2':r6('UI74-3_m2 take 2','902x1744'),
'UI75m1':r6('UI75-3_m1','852x1846'),'UI75m2':r6('UI75-3_m2','852x1846'),'UI75m3':r6('UI75-3_m3 take 2','852x1846'),'UI75m4':r6('UI75-3_m4','852x1846'),'UI75m5':r6('UI75-3_m5','852x1846'),'UI75m6':r6('UI75-3_m6','852x1846'),
'UI77m1':r6('UI77-1_m1 take 2','852x1846'),'UI77m2':r6('UI77-1_m2 take 2','852x1846'),
'UI78m1':r6('UI78-3_m1 take 2','852x1846'),'UI79m1':r6('UI79-3_m1 take 2','934x1684'),
'UI80m1':r6('UI80-3_m1','794x1722'),'UI80m2':r6('UI80-3_m2 take 2','852x1846'),'UI80m3':r6('UI80-3_m3 take 2','794x1981'),'UI80m4':r6('UI80-3_m4 take 2','852x1847'),
'UI81m1':r6('UI81-3_m1_c','804x1744'),'UI81m2':r6('UI81-3_m2_c','852x1846'),'UI81m3':r6('UI81-3_m3','851x1848'),'UI81m6':r6('UI81-3_m6_c','852x1846'),
'UI82m1':r6('UI82-1_m1_c take 2','794x1722'),'UI82m2':r6('UI82-1_m2_c take 2','794x1722'),
'UI83m1':r6('UI83-1_m1 take 2','852x1846'),'UI83m2':r6('UI83-1_m2','852x1846'),
'UI86m1':'/tmp/ref/6_UI86-3_m1_take_2_-_852x1846.webp','UI86m3':'/tmp/ref/6_UI86-3_m3_c_take_2_-_852x1846.webp','UI86m6':'/tmp/ref/6_UI86-3_m6_take_2_-_852x1846.webp',
}
