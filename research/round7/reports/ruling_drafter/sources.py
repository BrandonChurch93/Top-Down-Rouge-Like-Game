import re
L='/home/user/workspace/dk_decisions/round7/lead/'
N='lead/mail/p193/NOTES.md'
notes=open(L+'mail/p193/NOTES.md').read().split('\n')
heads=[(i,l) for i,l in enumerate(notes,1) if l.startswith('## ')]
def head(n):
    h=[l for i,l in heads if i<=n][-1][3:]
    m=re.match(r'(.*?(?:AM|PM) MT)',h)
    h=m.group(1) if m else h.split(':')[0]
    return h.replace('`','')
M={25:'lead/mail/TO-REF-CHAT-mail25-pill-dark-k21-four-lays.md',26:'lead/mail/TO-REF-CHAT-mail26-ten-lays-pushed-c10-c9-ruled.md',27:'lead/mail/TO-REF-CHAT-mail27-second-lays-commit.md',28:'lead/mail/TO-REF-CHAT-mail28-second-k-record.md',29:'lead/mail/TO-REF-CHAT-mail29-four-layouts-plaque-row0.md',30:'lead/mail/TO-REF-CHAT-mail30-mails38-39-answered-round4-last.md'}
R='lead/mail/p195/reads/'; P='lead/mail/p196/'; I='lead/mail/in/'
def n(*a): return ('N',a)
def f(path,where): return ('F',path,where)
def m(k,where): return ('F',M[k],where)
S={
'a':{1:[n(1255,1258,1261)],2:[n(1397,1485),f('lead/farm/r3/SNAPSHOT.txt','whole file')],3:[n(1437,1485),f('lead/farm/r3/RECEIVED.tsv','whole file, 73 lines')],4:[n(1486,1452)],5:[n(1487)],6:[n(1478)],7:[n(1436,1451,1467,1488)],8:[n(1489)],9:[f('lead/drafts/P2C-194-LETTERS.md','row (a); head only, left for the lead')]},
'b':{1:[n(1259,1310)],2:[n(1260,1338)],3:[n(1556)],4:[n(1557,1752,1996,2008,2014,2021,2022),f(P+'R4-LIB-B-RULED-B.txt','whole file')],5:[n(1558)],6:[n(1559)],7:[n(1560)],8:[n(1561,1571)],9:[n(1562)],10:[n(1753),f(P+'in_hud_301am.txt','whole mail')],11:[n(1303)],12:[n(1304)],13:[n(1400,1407)],14:[n(1733)],15:[n(1488)]},
'c':{1:[n(1232,1234,1235,1257)],2:[n(1236)],3:[n(1237,1243,1370)],4:[n(1238)],5:[n(1240,1242,1243)],6:[n(1334,1370)],7:[n(1334,1337,1468,1520)],8:[n(1338)],9:[n(1339)],10:[n(1340)],11:[n(1341,1407)],12:[n(1342)],13:[n(1343)],14:[n(1346)],15:[n(1347)],16:[n(1348)],17:[n(1351,1362)],18:[n(1469)],19:[n(1470)],20:[n(1471,1680,1933),f(R+'library_builder_238am.txt','Two rulings asked, point 2')],21:[n(1520,1521,1522,1523,1524,1681)],22:[n(1675,1676,1679,1684)],23:[n(1685,1996)],24:[n(1686)],25:[n(1687)],26:[n(1688,1998)],27:[n(1691,1692,1693,1694)],28:[n(1696,1697,1698,1699,1700,1701,1702),f(P+'in_boss_chest_store_305am.txt','the Chest writer, 3:04 AM MST')],29:[f(P+'in_library_309am.txt','whole mail'),n(1466)],30:[n(1951)],31:[f(P+'in_library_404am.txt','whole mail'),n(1995,1996,1997,1998,1999,2014),f(P+'R4-LIB-B-RULED-B.txt','whole file')]},
'd':{1:[n(1290,1295,1427,1709,1724,1960)],2:[n(1366,1419,1714)],3:[n(1453,1454,1455,1456,1457,1712,1959)],4:[n(1451,1714,1724)],5:[n(1717,1718,1719,1720,1933,1963,2006),f(P+'in_tool_354am.txt','the line that begins Left out'),f(R+'library_builder_238am.txt','Two rulings asked, point 2')],6:[n(1820),f(P+'in_boss_chest_store_305am.txt','the Chest writer, 3:04 AM MST')],7:[n(1292,1297,1459)],8:[n(1296,1382,1384,1386,1388,1390,1392),m(26,'points 1 and 2')],9:[n(1460,1544),m(27,'points 1 to 3')],10:[n(1713,1907,1964),m(30,'point 3'),f(I+'REF-CHAT-mail40-dec2-received-346am.txt','point 2, the cutter on point 3')],11:[m(29,'point 1')],12:[n(1839,1853),f(P+'in_tool_324am.txt','whole mail')],13:[f(P+'in_tool_354am.txt','whole mail'),n(1956,1959,1960,1961,1962,1963,1964,1976)]},
'e':{1:[n(1413,1435,1714,1729,1746),f(R+'text_tools_222am.txt','whole mail'),f(P+'in_tool_324am.txt','last sentence'),f(P+'in_text_tools_338am.txt','the line that begins Pair'),n(1889,1897,1960)],2:[n(1358,1362,1366)],3:[n(1327,1351,1412)],4:[n(1358,1399,1410,1437,1736)],5:[n(1400)],6:[n(1401)],7:[n(1402)],8:[n(1403)],9:[n(1404,1443)],10:[n(1405)],11:[n(1406)],12:[n(1407)],13:[n(1412)],14:[n(1408,1435,1444,1445)],15:[n(1439,1440)],16:[n(1441,1732,1739)],17:[n(1732,1733,1734,1892,1977)],18:[n(1741,1594,1891)],19:[n(1442,1734,1895)],20:[n(1740,1599,1895)],21:[n(1409,1743,1588,1594,1893,1894)],22:[n(1742,1650)],23:[f(P+'in_text_tools_338am.txt','whole mail'),n(1889,1891,1892,1893,1894,1895,1897)]},
'f':{1:[n(1318,1975)],2:[n(1290,1291,1294),m(25,'point 4')],3:[n(1423,1429,1431),f(I+'REF-CHAT-mail34-dec2-received-120am.txt','whole mail')],4:[m(27,'point 5'),f(I+'REF-CHAT-mail36-dec2-received-211am.txt','whole mail'),m(29,'point 3')],5:[n(1458)],6:[n(1975,1989,1966,1722),f(I+'REF-CHAT-mail40-dec2-received-346am.txt','point 3')],7:[n(1293,1347)],8:[n(1421)],9:[n(1292,1346,1279),m(25,'point 4, last line')],10:[m(29,'point 2'),m(30,'point 1'),n(1717,1619),f(I+'REF-CHAT-mail39-dec2-received-245am.txt','whole mail')],11:[m(29,'point 2, last bullet'),m(30,'point 5'),f(I+'REF-CHAT-mail40-dec2-received-346am.txt','point 4')],12:[m(25,'point 1'),n(1317)],13:[m(25,'point 2')],14:[m(25,'point 3'),m(26,'point 6'),m(30,'point 5')],15:[n(1318,1347,1348,1549,1687,1722,1975),m(29,'point 3'),m(30,'point 6')]},
'g':{1:[n(1320),m(25,'point 5')],2:[n(1549),m(28,'points 1 to 3')],3:[m(28,'point 4')],4:[m(26,'point 3'),n(1390)],5:[m(26,'point 4')],6:[m(26,'point 5'),m(30,'point 4, first bullet'),n(1787)],7:[n(1390),m(27,'point 3'),m(28,'point 5')],8:[m(30,'point 2'),n(1784,1787),f(I+'REF-CHAT-mail38-part1-dec2-received-240am.txt','parts 1 to 4')],9:[m(30,'point 4')],10:[n(1784,1786,1787,1788,1789,1932)],11:[f('lead/mail/','TO-REF-CHAT-mail25 to mail30; in/REF-CHAT-mail32 to mail44')],12:[n(1874,1875,1876,1877,1878,1879,1932,1937),f(P+'in_collator_329am.txt','whole mail')],13:[f(I+'REF-CHAT-mail40-dec2-received-346am.txt','whole mail'),n(1945,1947)],14:[f(I+'REF-CHAT-mail41-dec2-received-401am.txt','whole mail'),n(1982,1991,2007)],15:[f(I+'REF-CHAT-mail42-dec2-received-409am.txt','whole mail'),n(2016,2028)]},
'h':{1:[n(1266,1496)],2:[n(1570)],3:[n(1571,1757),f(P+'in_hud_301am.txt','whole mail')],4:[n(1757,1694)],5:[n(1572)]},
'i':{1:[n(1277)],2:[n(1277)],3:[n(1507,1578)],4:[n(1573)],5:[n(1574,1575,1576)],6:[n(1577)],7:[n(1579,1580)],8:[n(1758),f(P+'in_levelup_packs_300am.txt','the Level up writer, point 2')],9:[n(1759),f(P+'in_lessons_301am.txt','whole mail')]},
'j':{1:[n(1274)],2:[n(1274,1504)],3:[n(1274,1585)],4:[n(1581)],5:[n(1582,1583)],6:[n(1584)],7:[n(1760),f(P+'in_boss_chest_store_305am.txt','the Chest writer, 3:04 AM MST')],8:[n(1753)]},
'k':{1:[n(1284,1514,1587)],2:[n(1586)],3:[n(1588)],4:[n(1589)],5:[n(1590,1761)]},
'l':{1:[n(1268)],2:[n(1498,1595)],3:[n(1591,1592)],4:[n(1593,1762),f(P+'in_boss_stable_303am.txt','the Boss writer, 3:03 AM MST'),f(P+'in_boss_chest_store_305am.txt','the Boss writer, 3:04 AM MST')],5:[n(1594)],6:[n(1595)]},
'm':{1:[n(1275)],2:[n(1596,1764)],3:[n(1597)],4:[n(1598)],5:[n(1599,1763,1825),f(P+'in_text_tools_338am.txt','the line on point 6')],6:[n(1600)],7:[n(1825),f(P+'in_lessons_312am.txt','whole mail')]},
'n':{1:[n(1278)],2:[n(1508,1680)],3:[n(1601)],4:[n(1602,1765,2022)],5:[n(1603,1604)]},
'o':{1:[n(1281)],2:[n(1374,1609)],3:[n(1529)],4:[n(1605)],5:[n(1606)],6:[n(1607,1766,1996,2008,2014,2022)],7:[n(1608)]},
'p':{1:[n(1279)],2:[n(1279,1509,1618)],3:[n(1610),f('lead/integrate3/rulings_out/P2C-193.md','point (ar), first sentence')],4:[n(1611)],5:[n(1612),f('lead/integrate3/rulings_out/P2C-193.md','point (ar), second sentence')],6:[n(1613)],7:[n(1614,1615,1616,1617)],8:[n(1767,1937),f(P+'in_title_316am.txt','whole mail')]},
'q':{1:[n(1269)],2:[n(1619)],3:[n(1620)],4:[n(1768,1937),f(P+'in_world_map_314am.txt','whole mail')]},
'r':{1:[n(1272)],2:[n(1378,1502)],3:[n(1621,1622)],4:[n(1623,1769),f(P+'in_land_view_302am.txt','whole mail')]},
's':{1:[n(1280,1625)],2:[n(1624,1930),f(R+'loadout.txt','points 1 and 2'),f('lead/integrate3/rulings_out/P2C-193.md','point (e)')],3:[n(1626)],4:[n(1627,2022)],5:[n(1628)],6:[n(1770)]},
't':{1:[n(1276)],2:[n(1629)],3:[n(1630,1772,1930),f(P+'in_boss_stable_303am.txt','the Stable writer, 3:04 AM MST')],4:[n(1631)],5:[n(1632,1771),f(P+'in_boss_stable_303am.txt','the Stable writer, 3:04 AM MST'),f(R+'stable.txt','fault 2')],6:[n(1633)]},
'u':{1:[n(1283)],2:[n(1634)],3:[n(1635,2022)],4:[n(1636,2022)],5:[n(1637),f(R+'upgrades_cure4_216am.txt','whole mail')],6:[n(1638),f(R+'upgrades.txt','points 5 and 6')],7:[n(1773)]},
'v':{1:[n(1285,1534)],2:[n(1639),f(R+'store.txt','the cure')],3:[n(1640,1774),f(P+'in_boss_chest_store_305am.txt','the Store writer, 3:05 AM MST')],4:[n(1641,1774)],5:[n(1642)],6:[n(1643)],7:[n(1644)],8:[n(1645)]},
'w':{1:[n(1282)],2:[n(1646)],3:[n(1647)],4:[n(1648,2022)],5:[n(1649)],6:[n(1650)],7:[n(1651)],8:[n(1652)],9:[n(1775,1937),f(P+'in_codex_309am.txt','whole mail')]},
'x':{1:[n(1270)],2:[n(1500)],3:[n(1653,1654,1655,1656,1657,2022)],4:[n(1658)],5:[n(1776)]},
'y':{1:[n(1273)],2:[n(1503)],3:[n(1659)],4:[n(1660)],5:[n(1661)],6:[n(1662)],7:[n(1663)],8:[n(1777),f(P+'in_saves_259am.txt','whole mail')]},
'z':{1:[n(1267)],2:[n(1664),f(R+'ending.txt','point 1')],3:[n(1665)],4:[n(1778)]},
'aa':{1:[n(1271)],2:[n(1666,2022),f(R+'packs.txt','F4')],3:[n(1667,1779),f(P+'in_levelup_packs_300am.txt','the Packs writer')],4:[n(1668)],5:[n(1669),f('packs_layout_writer/close/ROUND3-READ.md','lines 23 and 24 (N2, N3)')],6:[n(1670)]},
'ac':{1:[n(1935,1197)],2:[n(1912,1914,1915,1916,1917,1918,1919,1920,1921,1946,1987),f(P+'in_plan_record_354am.txt','whole mail')],3:[n(1902,2028),f('lead/gallery/BY-PIECE-TASK.md','whole file')]},
}

# ---- after the load of round 4 (5:01 AM MT)
S.setdefault('ab',{})
def A(let,k,*src): S[let].setdefault(k,[]).extend(src)
A('a',10,n(2092,2153,2154,2166,2168),f('lead/farm/r4/LIVE-MD5-after-load.txt','whole file'))
A('a',11,n(2106,2113,2114,2115,2116,2117,2118,2119,2120,2121,2122,2123,2124),f('lead/farm/TO-WRITERS-round4.md','whole file'))
A('b',4,n(2109,2157))
A('b',16,n(2079,2090,2110,2157),f(P+'in_library_440am.txt','the line that begins B:'),f('lead/farm/r4/B-FALLS-28.tsv','whole file'))
A('c',27,n(2108)); A('c',28,n(2108))
A('c',32,n(2078,2085,2108,2155),f(P+'in_library_440am.txt','whole mail'),f('layout_library_builder/STAMP-24.md','The counts; Left out, one line each'))
A('c',33,n(2079,2090,2157),f(P+'in_library_442am.txt','whole mail'))
A('c',34,n(2080,2081,2082,2083,2084,2094,2107,2156,2166),f(P+'in_library_459am.txt','whole mail'))
A('d',13,n(2158),f(P+'in_tool_455am.txt','the line that begins Exit codes'))
A('d',14,n(2064,2065,2066,2067,2068,2093,2098,2099,2100,2158),f(P+'in_tool_455am.txt','whole mail'),f(P+'in_tool_456am.txt','whole mail'))
A('e',1,n(2066,2092))
A('f',16,n(2120,2128,2129,2130,2132,2136,2137,2139,2140,2145,2160))
A('g',15,n(2034))
A('g',16,f(I+'REF-CHAT-mail43-dec2-received-435am.txt','whole mail'),n(2043,2160))
A('g',17,f(I+'REF-CHAT-mail44-dec2-received-448am.txt','whole mail'),n(2073,2160))
for let,k,ln in (('h',6,2128),('i',10,2129),('j',9,2130),('k',6,2131),('l',7,2132),('m',8,2133),('n',6,2134),('o',8,2135),('p',9,2136),('q',5,2137),('r',5,2138),('s',7,2139),('t',8,2140),('u',8,2141),('v',9,2142),('w',10,2143),('x',6,2144),('y',9,2145),('z',5,2146),('aa',7,2147)):
    A(let,k,n(ln),f('lead/farm/r4/own_lines.json','the writer\'s own lines'))
A('i',11,n(2045,2129,2156)); A('aa',7,n(2155)); A('o',8,n(2155))
A('t',7,n(2038,2159),f(P+'in_stable_417am.txt','whole mail'),f(P+'R4-STABLE-B.txt','whole file'))
A('ac',4,n(2044,2046,2047,2051,2052,2053,2054,2055,2056,2057,2058,2172,2173,2174,2175,2176,2177,2178),f(P+'in_gallery_435am.txt','whole mail'))
A('t',5,n(2038))
A('l',8,n(2184)); A('n',7,n(2189,2190)); A('ac',4,f(P+'in_gallery_507am.txt','whole mail'))
A('j',10,n(2200,2201,2202,2203,1330)); A('x',7,n(2195))
A('c',28,n(2233)); A('v',6,n(2233)); A('v',9,n(2233,2234)); A('c',35,n(2208,2209,2210,2211,2212),f(P+'in_lessons_514am.txt','whole mail'),f(P+'in_lessons_515am.txt','whole mail'))
A('m',9,n(2217,2218,2219,2220,2221)); A('s',8,n(2226,2227)); A('i',12,n(2240)); A('j',11,n(2245),f(P+'ready4/chest_513am.txt','whole mail'))
A('u',9,n(2250,2251)); A('o',9,n(2256)); A('p',10,n(2261)); A('n',8,n(2235),f(P+'ready4/pause_512am.txt','whole mail')); A('x',8,n(2235),f(P+'ready4/settings.txt','whole mail'))
A('a',12,n(2266,2271,2211,2221)); A('d',15,n(2273),f(P+'in_tool_517am.txt','whole mail')); A('l',9,n(2270),f(P+'in_boss_513am.txt','whole mail')); A('i',12,f(P+'ready4/level_up.txt','whole mail'))
A('n',8,n(2267)); A('x',8,n(2267)); A('j',11,n(2267))
A('w',11,n(2278))
A('s',9,n(2283),f(P+'ready4/loadout_521am.txt','whole mail'))
A('u',10,n(2288),f(P+'ready4/upgrades_522am.txt','whole mail'))
A('c',36,n(2293),f(P+'in_library_524am.txt','whole mail')); A('ac',4,n(2293),f(P+'in_gallery_522am.txt','whole mail'))
A('m',10,n(2298),f(P+'ready4/lessons.txt','whole mail'))
A('k',7,n(2303,2304)); A('a',13,n(2303,2304))
A('k',8,n(2378),f(P+'ready4/evolve_549am.txt','whole mail')); A('h',7,n(2318)); A('i',13,n(2319)); A('j',12,n(2320)); A('k',9,n(2321)); A('l',10,n(2322)); A('m',11,n(2323)); A('n',9,n(2324)); A('o',10,n(2325)); A('p',11,n(2326)); A('q',6,n(2327)); A('r',6,n(2328)); A('s',10,n(2329)); A('t',9,n(2330)); A('u',11,n(2331)); A('v',10,n(2332)); A('w',12,n(2333)); A('x',9,n(2334)); A('y',10,n(2335)); A('z',6,n(2336)); A('aa',8,n(2337)); A('a',14,n(2309,2310,2311,2312,2313,2378,2396),f('lead/farm/r4/SNAPSHOT.txt','whole file')); A('c',37,n(2354,2355,2356,2357)); A('d',16,n(2371,2372,2373)); A('e',24,n(2362,2363,2364,2365,2366)); A('g',18,n(2348)); A('f',17,n(2343,2344,2345,2346,2347))
A('y',11,n(2403))
A('a',15,n(2408,2409)); A('c',38,n(2411)); A('d',17,n(2414)); A('e',25,n(2415),f(P+'in_texttools_605am.txt','whole mail')); A('g',19,n(2412),f(P+'in_collator_557am.txt','whole mail')); A('j',13,n(2409,2417)); A('i',14,n(2417)); A('p',12,n(2417)); A('w',13,n(2417)); A('y',12,n(2410))
A('h',8,n(2431)); A('i',15,n(2432)); A('j',14,n(2433)); A('k',10,n(2434)); A('l',11,n(2435)); A('m',12,n(2436)); A('n',10,n(2437)); A('o',11,n(2438)); A('p',13,n(2439)); A('q',7,n(2440)); A('r',7,n(2441)); A('s',11,n(2442)); A('t',10,n(2443)); A('u',12,n(2444)); A('v',11,n(2445)); A('w',14,n(2446)); A('x',10,n(2447)); A('y',13,n(2448)); A('z',7,n(2449)); A('aa',9,n(2450)); A('a',16,n(2421,2422,2423,2424,2425,2426,2427))
A('a',17,n(2455,2456,2457,2464)); A('e',26,n(2461)); A('i',16,n(2460)); A('x',11,n(2458)); A('y',14,n(2464))
A('c',39,n(2482,2483,2484,2485)); A('d',18,n(2468,2469,2470)); A('e',27,n(2490,2491,2492)); A('g',20,n(2476))
A('a',18,n(2500,2502)); A('a',16,n(2606)); A('aa',10,n(2506)); A('w',15,n(2507)); A('v',12,n(2508)); A('m',13,n(2509)); A('x',12,n(2510))
A('b',17,n(2513,2515,2525,2549,2584,2609)); A('c',40,n(2513,2515,2517)); A('c',41,n(2519,2607)); A('c',42,n(2521)); A('c',43,n(2523)); A('c',44,n(2525,2527)); A('c',45,n(2529,2530,2531,2532,2533,2534,2535,2536,2537,2538,2539,2540)); A('c',46,n(2542)); A('e',28,n(2527,2550,2551,2595,2610)); A('i',17,n(2557)); A('i',15,n(2519,2557,2607)); A('i',10,n(2607))
A('h',9,n(2545,2556)); A('j',15,n(2545,2558)); A('k',11,n(2545,2559)); A('l',12,n(2545,2560)); A('m',14,n(2545,2561)); A('n',11,n(2545,2562)); A('o',12,n(2545,2563)); A('p',14,n(2545,2564)); A('q',8,n(2545,2565)); A('r',8,n(2545,2566)); A('s',12,n(2545,2567)); A('t',11,n(2545,2568)); A('u',13,n(2545,2569)); A('v',13,n(2545,2570)); A('w',16,n(2545,2571)); A('x',13,n(2545,2572)); A('y',15,n(2545,2573)); A('z',8,n(2545,2574)); A('aa',11,n(2545,2575)); A('x',14,n(2572,2573,2598,2615)); A('a',19,n(2545,2547,2548,2552,2585)); A('a',20,n(2602,2606)); A('b',18,n(2548,2549,2550,2551)); A('b',19,n(2530,2565,2569,2609)); A('b',20,n(2537,2571,2609)); A('e',29,n(2590,2592,2593,2594,2595,2596,2597,2598,2599)); A('d',19,n(2581)); A('g',21,n(2581))
A('a',21,n(2621,2623)); A('b',21,n(2624)); A('e',30,n(2625,2628)); A('i',18,n(2626,2629,2631,2667)); A('a',9,n(2663)); A('c',32,n(2664)); A('b',17,n(2665)); A('c',43,n(2666)); A('x',15,n(2627))
A('k',12,n(2633,2635,2639)); A('r',9,n(2633,2635,2640)); A('t',12,n(2633,2635,2641)); A('m',15,n(2633,2635,2643)); A('u',14,n(2633,2635,2644)); A('s',13,n(2633,2635,2645)); A('v',14,n(2633,2635,2646)); A('x',16,n(2633,2635,2647)); A('q',9,n(2633,2635,2648)); A('n',12,n(2633,2635,2649)); A('i',19,n(2633,2639,2642,2671)); A('w',17,n(2660,2673)); A('y',16,n(2660,2673)); A('a',22,n(2633,2635,2649,2673)); A('b',22,n(2640,2648,2669)); A('e',31,n(2652,2654,2655,2656,2657,2670)); A('ab',1,n(2552,2613,2643,2648)); A('ab',2,n(2593,2584,2648,2670)); A('ab',3,n(2663)); A('ac',5,n(2578,2580,2582,2583,2584,2585,2586,2587,2614)); A('ac',6,n(2663)); A('ac',7,n(2663)); A('ac',8,n(2663))
A('g',22,n(2677,2679,2681,2683,2684,2685,2686,2688,2692,2694,2695,2696,2697,2698,2699,2700,2701,2703,2705,2707,2709,2716),f(P+'mail31.body.txt','whole file')); A('f',18,n(2690,2711,2712,2713,2714))
A('e',32,n(2719,2721,2722,2723,2724,2725,2726,2727,2744)); A('g',23,n(2730,2732,2733,2734,2735,2745)); A('f',19,n(2736,2745)); A('ac',9,n(2730,2732,2736,2737,2738,2745)); A('v',15,n(2725,2744)); A('a',23,n(2677,2746))
A('ac',10,n(2750,2752,2753,2754,2755,2756,2757,2758,2759,2760))
A('e',33,n(2773,2775,2776,2777,2778,2779,2785)); A('i',20,n(2763,2765,2766,2767,2768,2769,2770,2786,2787,2788)); A('m',16,n(2768,2769,2788))
A('g',24,n(2792,2794)); A('f',20,n(2797)); A('ac',11,n(2792,2794,2795,2796,2797,2798)); A('ac',12,n(2801,2803,2804))
A('p',15,n(2807,2809,2810,2811,2812,2813,2814,2815,2816,2817,2857)); A('e',37,n(2820,2822,2823,2824,2825,3034)); A('i',21,n(2838,2840,2841,2842,2843,2844)); A('m',17,n(2841)); A('ac',13,n(2828,2830),f(P+'in_collator_749am_755am.txt','Collator, 7:55 AM')); A('ac',14,n(2833,2835)); A('m',14,n(2850)); A('m',16,n(2850)); A('i',17,n(2850)); A('i',20,n(2842)); A('w',17,n(2852,2853),f(P+'in_codex_719am.txt','whole file')); A('y',16,n(2853),f(P+'in_saves_719am.txt','whole file')); A('ac',12,n(2835)); A('g',24,n(2854),f(P+'in_collator_749am_755am.txt','Collator, 7:49 AM'))
A('a',24,n(2860,2862,2863,2864,2865,2867)); A('e',35,n(2860,2862,2863)); A('c',47,n(2893,2895,2896,2897,2898,2899)); A('i',22,n(2860,2870)); A('m',18,n(2860,2874,2875,2876)); A('o',13,n(2860,2878)); A('p',16,n(2860,2879)); A('s',14,n(2860,2882)); A('v',16,n(2860,2885)); A('w',18,n(2860,2886)); A('x',17,n(2860,2887)); A('y',17,n(2860,2888)); A('z',9,n(2860,2889)); A('h',10,n(2860,2869)); A('j',16,n(2860,2871)); A('k',13,n(2860,2872)); A('l',13,n(2860,2873)); A('n',13,n(2860,2877)); A('q',10,n(2860,2880)); A('r',10,n(2860,2881)); A('t',13,n(2860,2883)); A('u',15,n(2860,2884)); A('aa',12,n(2860,2890))
A('ac',15,n(2902,2904,2905,2906,2907,2908,2909))
A('e',36,n(2912,2914,2915,2916,2917,2918))
A('i',23,n(2932,2934,2935,2936,2937,2938,2939)); A('ac',16,n(2921,2923,2924,2925,2926,2927,2928,2929))
A('e',34,n(2942,2944,2945,2946,2947,2948,2949,3034)); A('p',17,n(2952,2954,2955,2956,2957)); A('i',24,n(2960,2962,2963,2964))
A('a',25,n(2974,2976,2977),f(P+'finals/FINALS.tsv','whole file')); A('p',18,n(2967,2969,2970,2971,2978)); A('p',19,n(2977),f(P+'finals/title_812am.txt','whole file'),f(P+'in_title_832am.txt','whole file'),f(P+'finals/title.txt','whole file')); A('e',38,n(2979)); A('d',20,n(2979)); A('c',48,n(2980)); A('k',14,n(2977),f(P+'finals/evolve.txt','whole file')); A('r',11,n(2977),f(P+'finals/land_view.txt','whole file')); A('v',17,n(2977),f(P+'finals/store.txt','whole file')); A('y',18,n(2977),f(P+'finals/saves.txt','whole file')); A('m',19,n(2977),f(P+'finals/lessons.txt','whole file')); A('x',18,n(2977),f(P+'finals/settings.txt','whole file')); A('ab',3,n(2981)); A('ac',7,n(2981)); A('ac',6,n(2981),f('lead/mail/p193/SLIVERS-r4.md','## Totals'),f('look_diff_collator/UNEVEN-GAPS-r4.md','## The count'),f('lead/farm/r4/BANDS-R4.tsv','whole file, 169 lines')); A('ac',8,n(2981),f('/tmp/dk_integrate/research/round7/compose/gallery/README.md','the table and the lines under it')); A('ab',2,n(2979)); A('e',35,n(2979)); A('k',6,n(2977)); A('r',8,n(2977)); A('v',13,n(2977)); A('v',14,n(2977)); A('y',15,n(2977)); A('x',16,n(2977)); A('m',15,n(2977))
A('a',26,n(2985,2987,2989,2990,2992)); A('e',39,n(2985,2987,2988,2989,3005)); A('h',11,n(2985,2994)); A('i',25,n(2985,2995)); A('j',17,n(2985,2996)); A('k',15,n(2985,2997)); A('l',14,n(2985,2998)); A('m',20,n(2985,2999)); A('n',14,n(2985,3000)); A('o',14,n(2985,3001)); A('p',20,n(2985,3002)); A('q',11,n(2985,3003)); A('r',12,n(2985,3004)); A('s',15,n(2985,3005)); A('t',14,n(2985,3006)); A('u',16,n(2985,3007)); A('v',18,n(2985,3008)); A('w',19,n(2985,3009)); A('x',19,n(2985,3010)); A('y',19,n(2985,3011)); A('z',10,n(2985,3012)); A('aa',13,n(2985,3013))
A('a',27,n(3036,3038)); A('e',40,n(3024,3026,3027,3028,3035,3037,3042)); A('k',16,n(3016,3018,3019,3020,3021,3041)); A('o',15,n(3039)); A('p',21,n(3040)); A('e',39,n(3039)); A('k',6,n(3041)); A('k',14,n(3041))
A('y',20,n(3036,3038),f(P+'in_saves_839am.txt','whole mail')); A('v',19,n(3036,3038),f(P+'in_store_839am.txt','whole mail')); A('x',20,n(3036,3038),f(P+'in_settings_839am.txt','whole mail')); A('s',16,n(3036,3038),f(P+'in_loadout_839am.txt','whole mail')); A('m',21,n(3036,3038),f(P+'in_lessons_840am.txt','whole mail')); A('p',22,n(3036,3038),f(P+'in_title_841am.txt','whole mail')); A('n',15,n(3036,3038),f(P+'in_pause_840am.txt','whole mail')); A('aa',14,n(3036,3038),f(P+'in_packs_839am.txt','whole mail')); A('u',17,n(3036,3038),f(P+'in_upgrades_839am.txt','whole mail')); A('o',16,n(3036,3039),f(P+'in_results_839am.txt','whole mail'))
A('e',41,n(3046,3048,3049,3050,3051,3052,3053,3058,3059,3060,3061,3062,3063,3064,3065)); A('e',34,n(3049,3050,3061,3062)); A('c',49,n(3066)); A('c',45,n(3066)); A('k',17,n(3066)); A('j',18,n(3066))
A('i',26,n(3072),f(P+'in_level_up_900am.txt','whole mail'),f('/home/user/workspace/dk_compose/out/level_up/look/RULES.md','## Known items')); A('ac',17,n(3070,3072,3073)); A('a',27,n(3072))
A('ac',7,n(3072,3073),f('ruling_drafter/in_collator_904am_to_drafter.txt','whole mail'),f('/home/user/workspace/dk_compose/list/STAND-INS.md','whole file, md5 and count of lines'),f('look_diff_collator/NOT-LANDED-4.md','whole file'))
A('i',27,n(3076,3078,3079,3080,3081,3082,3083)); A('r',13,n(3086,3088,3089,3090)); A('ac',18,n(3093,3095,3096,3097)); A('ac',7,n(3095,3097))
A('i',27,n(3102),f(P+'in_level_up_914am.txt','whole mail')); A('r',13,n(3102),f(P+'in_land_view_914am.txt','whole mail')); A('ac',18,n(3100,3102)); A('i',26,n(3102))
A('ac',7,n(3100,3102),f('ruling_drafter/in_collator_915am_to_drafter.txt','whole mail')); A('ac',18,f('ruling_drafter/in_collator_915am_to_drafter.txt','whole mail'))
A('ac',19,n(3105,3107,3109,3110,3111,3112,3113,3114)); A('ac',7,n(3115)); A('e',42,n(3117)); A('e',18,n(3117)); A('r',14,n(3117)); A('r',13,n(3113)); A('w',20,n(3117,3120)); A('w',20,f('lead/farm/r4/KNOWN-SHARED.md','line 8')); A('ab',4,n(3119,3120,3121,3122),f('lead/farm/r4/KNOWN-SHARED.md','whole file')); A('ab',3,n(3126),f('/tmp/dk_integrate/research/round7/compose/KNOWN.tsv','column module, counted'),f('/tmp/dk_integrate/research/round7/compose/KNOWN-ITEMS.md','its heads')); A('ab',2,n(3119)); A('ab',3,f('/home/user/workspace/dk_compose/out/banish_confirm/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/evolution/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/boss_warning/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/end_run_confirm/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/restart_confirm/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/revive_prompt/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/post_revive/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/abandon_confirm/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/world_map/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/campaign_ending/look/RULES.md','head Known items'),f('/home/user/workspace/dk_compose/out/app_icon/look/RULES.md','head Known items')); A('c',50,n(3124)); A('c',47,n(3124)); A('c',48,n(3119,3124)); A('d',20,n(3120)); A('i',26,n(3114))
A('ac',20,n(3133,3135,3136,3137,3138,3139))
A('ac',20,n(3142,3144,3146)); A('ac',21,n(3133,3135,3136,3137,3139,3148,3149,3150)); A('ab',3,n(3152,3156),f('/tmp/dk_integrate/research/round7/compose/KNOWN.tsv','column module, counted again in the list of 9:31 AM MT')); A('e',42,n(3155)); A('ac',19,n(3158)); A('ac',7,n(3157)); A('a',27,n(3150))
# figure check of 9:46 AM MT: lines that hold a figure word for word and that the row did not name
A('k',14,f('lead/mail/p196/finals/evolve_prev1.txt','his FINAL line of that hour, whole'))
A('m',19,f('lead/mail/p196/finals/lessons_prev1.txt','his FINAL line of that hour, whole'))
A('r',11,f('lead/mail/p196/finals/land_view_prev1.txt','his FINAL line of that hour, whole'))
A('v',3,f('lead/mail/p195/reads/store.txt','line 10'))
A('v',17,f('lead/mail/p196/finals/store_prev1.txt','his FINAL line of that hour, whole'))
A('x',18,f('lead/mail/p196/finals/settings_prev1.txt','his FINAL line of that hour, whole'))
A('y',18,f('lead/mail/p196/finals/saves_prev1.txt','his FINAL line of that hour, whole'))
A('d',3,f('lead/mail/p195/reads/tool_builder_214am.txt','line 9'))
A('e',16,f('lead/mail/p195/reads/text_tools_222am.txt','line 11'))
A('c',21,f('lead/mail/p195/reads/library_builder_238am.txt','whole mail'))
A('e',17,f('lead/mail/p195/reads/text_tools_222am.txt','whole mail'))
A('h',7,n(2309))
A('i',13,n(2309))
A('j',12,n(2309))
A('k',9,n(2309))
A('l',10,n(2309))
A('m',11,n(2309))
A('n',9,n(2309))
A('o',10,n(2309))
A('p',11,n(2309))
A('q',6,n(2309))
A('r',6,n(2309))
A('s',10,n(2309))
A('t',9,n(2309))
A('u',11,n(2309))
A('v',10,n(2309))
A('w',12,n(2309))
A('x',9,n(2309))
A('y',10,n(2309))
A('z',6,n(2309))
A('aa',8,n(2309))
A('a',3,n(1987))
A('a',8,n(1552))
A('a',10,n(2093))
A('b',11,n(1302))
A('c',5,n(1257))
A('c',22,n(1570))
A('d',5,n(1722))
A('e',23,n(1731))
A('e',28,n(2719))
A('e',32,n(2763))
A('f',5,n(1423))
A('f',10,n(1818))
A('g',12,n(1784))
A('i',15,n(2763))
A('k',6,n(2954))
A('m',14,n(2550))
A('m',19,n(3033))
A('r',8,n(2934))
A('z',3,n(1700))
A('ac',6,n(2515))
A('u',4,f('lead/mail/p195/reads/upgrades.txt','line 8'))
order=[chr(97+i) for i in range(26)]+['aa','ab','ac']
rows=['point\tfile\tline or heading']
import os
ROOT='/home/user/workspace/dk_decisions/round7/'
for let in order:
    if let in():
        rows.append('(%s)\tlead/drafts/P2C-194-LETTERS.md\trow (%s); head only, left for the lead'%(let,let)); continue
    for k in sorted(S[let]):
        for src in S[let][k]:
            if src[0]=='N':
                parts=[]
                for ln in src[1]:
                    assert ln<=len(notes) and len(notes[ln-1])>10,(let,k,ln)
                    parts.append('line %d (%s)'%(ln,head(ln)))
                rows.append('(%s) (%d)\t%s\t%s'%(let,k,N,'; '.join(parts)))
            else:
                p=src[1]
                assert os.path.exists(p if p.startswith('/') else ROOT+p),p
                rows.append('(%s) (%d)\t%s\t%s'%(let,k,p,src[2]))
open(L+'drafts/P2C-194-SOURCES.tsv','w').write('\n'.join(rows)+'\n')
print(len(rows)-1,'rows')
# check all parts covered
import subprocess
t=open(L+'drafts/P2C-194-part1.md').read().split('\n')
for ln in t:
    if not ln: continue
    let=re.match(r'- \((\w+)\)',ln).group(1)
    exp=1
    for mm in re.finditer(r'(?<=[.)]) \((\d+)\) (?=\S)',ln):
        if int(mm.group(1))==exp: exp+=1
    if let in S and max(S[let])!=exp-1 and let!='a': print('MISMATCH',let,max(S[let]),exp-1)
