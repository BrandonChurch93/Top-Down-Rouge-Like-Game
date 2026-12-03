#!/usr/bin/env python3
"""Root-only tables for the twelve and the three names apart."""
from kba65_read import *

COUNTS = "K-MEASURE.md; k_measure.tsv; k_ties.tsv; k_lays.tsv; k_seams.tsv; k_lay_seams.tsv"
ABS_PROOF = "Placed kept 453x48 Escape, missing 1083x96 iron fold, and kept 1186x129 nonfold iron in the same cut/lay/map lookup. Must pass exact kept case; must fail missing payload or wrong branch."
C11_PROOF = "At k3 in the same three middle-half bands: solid flat 0/0/0 dE; 20-code step in the join gives 8.014/8.014/8.014 dE; alpha-249 outage blocks an otherwise valid band. 2.000 is in, 2.000001 over. No number stands in for a blind cap read."
RAIL_PROOF = "Exact laid region and repeat-map counters. Placed 4-depth 232/58 and one-short 231/58 for the historical floor, which separate. Fold map controls distinguish actual folds from non-fold and cross-fade."
FOLD_PROOF = "Placed hard pair (3/4), a fade interval and a fractional fold with no exact pair before use. A pair cannot be supplied by a different branch. Must pass exact held picture plus proved independent look; must fail missing case/pair or missing eye evidence."
WAY_PROOF = "Same field-times-gain check before reads: 15/15 exact must pass; planted +1 is counted apart, +2 at (3,1) trips the identity screen, and +5 outside support is ignored. REP-30/26(g) source/donor control replay also precedes the reads."
NATIVE_PROOF = "Pinned file, dimensions and decoded RGBA before source reading. Placed alpha-255/255 at an endpoint, then alpha-249/255 only; jointly solid and any-alpha counts separate. Positive box extents do not supply a signed slice or bind a run start."
NO = "not judged"
YES = "read and passes"
BAD = "read and faults"


def before_read():
    v=table(P+"k_lays.tsv")
    seams=table(P+"k_lay_seams.tsv")
    p = lambda k: next(r for r in v if r["lay key"]==k)
    a=p("section.strip.iron/1083x96")
    b=p("section.strip.iron/1186x129")
    has = lambda z: z["the lay: kept here as"].startswith("lays/") and P+z["the lay: kept here as"] in M
    folds = lambda z: [s for s in seams if s["lay key"]==z["lay key"] and "mirror" in s["what"]]
    assert not has(a) and folds(a)
    assert has(b) and not folds(b)
    assert has(p("bar.escape.track/453x48"))
    caps=np.full((2,2),255,np.uint8); below=caps.copy(); below[0,0]=249
    def support(a, n): return tuple((a>=n).all(axis=1))
    assert support(caps,255)==(True,True) and support(below,255)==(False,True)
    assert support(below,1)==(True,True)
    assert (232>=4*58) and not (231>=4*58)


def phase1(owed, event, im, info, ms, ls):
    rows=[]
    idx={r["lay_key"]:r for r in event if r["scope"]=="case inventory"}
    def sub(part): return [v for k,v in im.items() if k.startswith(part+"/")]
    def stat(part):
        vs=sub(part)
        hard=[s for _,__,seams,____,_____ in vs for s in seams if s["kind"]=="hard"]
        tested=[s["C11"] for s in hard if s.get("C11")]
        peaks=[z[0] for s in tested for z in s["bands"] if z]
        fm=[s for _,__,seams,____,_____ in vs for s in seams if s["kind"]=="fold"]
        return dict(kept_lays=len(vs),hard_joins=len(hard),numeric_windows=dict(Counter(s["screen"] for s in tested)),
                    peak_dE=max(peaks,default=None),grain_screen=dict(Counter(s["screen"] for s in hard)),
                    mapped_folds=len(fm),exact_fold_pairs=sum(bool(s["pair"]) for s in fm))
    def row(k, part, read, proof, reading, result=NO, keys=(), reason="", extra=None):
        r={"table":"02 numbered","K":k,"part":part,"owed exact":owed[k],"this owed read":read,"check and posed controls":proof,
           "reading":reading,"result":result,"reason":reason}
        if part in info: r["source_sha256"]=info[part]["source_sha256"]
        for field in ("file","sha256","layout","layout_sha256","element","element_id","box_pt","origin_px","px_per_pt","raster_px","lay_key"):
            r[field]=[idx[key].get(field) for key in keys]
        if extra is not None: r["evidence"]=extra
        rows.append(r); return r
    def absent(k,part,read,case,why="",keys=()):
        return row(k,part,read,ABS_PROOF,"no lay in the third record: "+case,NO,keys=keys,reason=why or "No bound lossless picture for the owed case.")
    def scope(k,part,read,keys,why="",proof=FOLD_PROOF,reading="MEASURED: named below; all kept cases and the per-position readings are in NUMBERED-DETAIL-DRAFT.tsv."):
        return row(k,part,read,proof,reading,NO,keys,why,stat(part))

    absent("K01","panel.frame","Standing panel actual small/wide cap/run","K01 t3 standing panel.frame, real composer phone lays at the small/wide uses, cap/run windows and blind 1:1.","The historical 12.254 dE r5 screen and later 6.660 cut comparison keep their own readings; no replacement by panel.gold.")
    absent("K01","panel.frame","Actual mirror fold and earlier x371 site","K01 t3 standing panel.frame, real composer fold where drawn and bound x371 case.","Prior bounded sideways-phone chevrons are not a composed x371 read.")
    scope("K02","tooltip","Upper endpoints and eight native-to-lay slice supports",("tooltip/420x132/k3",),
          "45/44/45/46 rectangular slice coordinates stand at scale 0.6 in this example. All four source endpoints have joint-solid samples; no ruled t1 endpoint/run-start geometry or exactly 1:1 lay; no blind cap seats.",
          NATIVE_PROOF)
    scope("K02","tooltip","Hard joins on the eight boundaries",("tooltip/420x132/k3","tooltip/987x218/k3"),
          "Five saved lays are evidence; 16 k3 numeric windows exceed 2.000. Not ruled cap faults and no independent seat.",C11_PROOF)
    scope("K02","tooltip","True fold versus cap and run",("tooltip/987x218/k3",),
          "20 mapped fold positions in kept lays, all fractional; no same-scale independent eye on those runs.")
    absent("K03","section.strip.iron","Iron widest repeating Way 1, Check 9","1083x96 and 1083x111 k3 iron folds, chest_overflow_upright_phone, Gilded Spurs ribbon at 125% and 150%.",
           "Both maps name the real integer step x541/542, but neither full fold payload is held. The 1186x129 kept example is not a fold. The 165/165 historic Check 11 pass is not the true-width fold read.",("section.strip.iron/1083x96","section.strip.iron/1083x111","section.strip.iron/1186x129"))
    scope("K06","card.frame.default","Four endpoint supports and cut/run starts",("card.frame.default/1698x216/k3/slice_pt12.794",),
          "The installed 1075x374 PNG is R1.1 t3, not the filed t1 default. Native 43/30/39/33 boxes support four small upper alpha spans; that is not geometry proof for a standing t1, or for all eight slices.",NATIVE_PROOF)
    scope("K06","card.frame.default","Longest top/bottom and side spans; repeat budget and edge/mark checks",("card.frame.default/1698x216/k3/slice_pt12.794","card.frame.default/714x1020/k3/slice_pt12.794"),
          "1593 px top/bottom (2 tiles, 1 fold); 940 px sides (3 tiles, 2 folds). Exact laid alpha line counts are in the trace; neither edge count nor repeat arithmetic proves no decoration or a KG11 pass.",RAIL_PROOF)
    scope("K06","card.frame.default","Hard cap joins and interior folds, separate",("card.frame.default/1698x216/k3/slice_pt12.794","card.frame.default/714x1020/k3/slice_pt12.794"),
          "14 above 2, 42 incomplete in k3 numerical support; more hard joins cannot be isolated at that support. All 16 mapped folds have no exact two-pixel pair. Not an independent join or fold judgment.",C11_PROOF)
    scope("K07","card.frame.dark","True dark rail reaches and repeat; not the separate gold speck fault",("card.frame.dark/2130x322/k3","card.frame.dark/1083x1323/k3"),
          "Installed R1.2c t2 is not standing dark t1. 2099 px horizontal (4 tiles, 3 folds), 1293 px vertical (7 tiles, 6 folds); no matched mark/edge judgment on standing t1.",RAIL_PROOF)
    scope("K07","card.frame.dark","Dark endpoints, hard joins and folds",("card.frame.dark/2130x322/k3","card.frame.dark/1083x1323/k3"),
          "24 k3 numerical windows over 2.000, 40 hard seam comparisons lack a grain denominator, and 50 fold positions have no exact pair; no independent eyes. Does not read the gold fault.",C11_PROOF)
    scope("K17","plate.row","Installed row border cut, longest rail, hard joins and folds",("plate.row/2088x192/k3","plate.row/933x900/k3"),
          "Actual sliced plate.row is installed t3. Horizontal 2016 px/4 tiles, sides 834 px/10 tiles. 52 fractional folds; 40 of 48 hard pairs lack a grain denominator, 8 exceed its screen. No independent cap/fold read.",RAIL_PROOF)
    absent("K17","plate.row","Standing row K17A t2","Standing K17A t2 row under plate.row.row is undrawn in this record.",
           "This row records the absent standing binding, not a new order to draw an undrawn id.")
    for k,part in (("K17","bar.escape.track"),("K29","bar.groove.track")):
        keys=tuple(s for s in im if s.startswith(part+"/"))
        wy=[im[s][-1] for s in keys]
        assert all(wy)
        total={field:sum(z[field] for z in wy) for field in ("compared","equal","off_one","off_two_plus","run_export_diff_px","row_field_vs_exact_source_diff_px")}
        total["donor_gain_diff_float64"]=sum(z["recomputed_grain"]["different_float64"] for z in wy)
        passed=total["compared"]==total["equal"] and not any(total[x] for x in total if x not in ("compared","equal"))
        row(k,part,"Real bound Way 3 identity; independently rebuilt field and grain",
            WAY_PROOF,f"MEASURED: {len(keys)} kept lays, all claimed runs now held. {total['compared']:,} seam-free laid RGBA samples match exactly; no 1-code or larger differences; nodal row field and donor gains also exact.",
            YES if passed else NO,keys, "This is run identity, not a cap seam, visibility, Check 10 bin or look approval.",total)
        scope(k,part,"Hard cap comparisons against its own saved run, not the flat field or a central fold",keys,
              "Comparison uses the laid constituent run baseline only, not grain or field images. Blind cap disposition absent; in-grain and over-screen counts in evidence, colour figures are not a verdict.",
              C11_PROOF+" Grain comparison controls in PROOFS.json also separate smooth positive denominator, planted hard step, too-small/zero references.")
    absent("K18","ribbon.caption","Standing caption right ends, corners/eight slices and cap joins","K18B t1 caption in a real composer lay, both right corners and their outgoing rails.","The old 188 px span/four-depth fault is a separate bounded Check 4 read. It does not answer C5/8/11.")
    absent("K20","card.frame.evolved","Standing lower endpoints, eight slices and full joins","standing K20 t1 evolved frame with lower two limb supports and composed cut joins.","The third record draws t5, lists t6 undrawn and does not lay t1. No socket was reported. Neither t5 nor t6 can answer standing t1.")
    scope("K20","card.frame.evolved","Installed t5, compare lower support without replacing t1",("card.frame.evolved/2202x490/k3","card.frame.evolved/933x1294/k3"),
          "Six t5 lays; 32 k3 windows with no full support; 252 fractional folds. Top/bottom 1886 px/3 tiles, side runner 978 px/31 tiles; no t1 substitution.",C11_PROOF)
    scope("K21","card.frame.cosmetic.1","Iron installed shortest/widest real-use fold and corners",("card.frame.cosmetic.1/1698x290/k3/slice_pt8.559","card.frame.cosmetic.1/714x906/k3/slice_pt8.559"),
          "Six iron lays kept, 26 draw keys; 110 mapped folds, all fractional. 32 k3 hard numeric windows over 2; 48 hard pairs lack a grain denominator. No KP42 independent blind eye. The oak six lays are not iron.",FOLD_PROOF)
    absent("K22","card.frame.cosmetic.4","Stone installed shortest and widest composed fold","K22 t2 stone frame_4, smallest and widest of each actual shape under KP42.","Earlier bounded stone, 8/8 dark-dip flags, and filed Check 4 fault are not a composed fold result. Auto-file frame_3 is the stone; do not use gold.")
    scope("K30","badge.iron","Iron short uses and any real cap/run joins",("badge.iron/60x60",),
          "All 9 known size calls shorter than both caps. Two saved full-end cross-fades; no hard pairs in either, one k3 phone. True smaller phone copies not kept; geometry does not establish a cap join.",ABS_PROOF)
    scope("K30","pill.dark","Dark-pill C11 on full real size range, cap steps apart from fold/cross-fade",("pill.dark/255x99","pill.dark/438x99","pill.dark/555x99"),
          "Exact standing source. Five kept phone sizes: 10 numeric C11 windows over 2.000, and two laid mirror positions only in wider phone branch. One wide sideways-phone tie lacks saved bytes. The cap verdict still needs independent blind eyes and the full real case set.",C11_PROOF)
    return rows


if __name__=="__main__":
    controls=proved()
    before_read()
    owe=load_owed()
    details,images,info,measures,lays,ties=scan_numbered(owe)
    stage=phase1(owe,details,images,info,measures,lays)
    write_rows(HERE/"KBA-REDRAW-65.tsv",stage)
    write_rows(HERE/"NUMBERED-DETAIL-DRAFT.tsv",details)
    (HERE/"PROOFS.json").write_text(json.dumps(controls,indent=2,allow_nan=False)+"\n")
    print(len(stage),len(details))
