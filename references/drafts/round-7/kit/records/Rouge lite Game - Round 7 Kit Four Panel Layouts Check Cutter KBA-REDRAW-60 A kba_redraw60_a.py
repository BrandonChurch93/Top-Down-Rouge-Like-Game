#!/usr/bin/env python3
"""Root-only: close four missing layout bindings using the frozen REDRAW-59 runner."""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import sys
import tarfile


WORK = Path("/home/user/workspace")
RESULT = Path("/dev/shm/kba-matte/REDRAW-60/A")
IN = Path("/home/user/.perplexity/attachments/2962d73a2a4a49789622eb98d6f93ab6")
H59 = "5090ec698029bfc79de01b96eee47e6b3cb4c3c20d5b62aa7edfa7c914e50160"
PANEL = (122880, "f7360c2a6776c79c8709aed7239622fe81f0026308304a83329f04608f92bb6b")
MAIL29 = (2929, "973852ee9776c866f06484c70cfa169b0c25db471dba75b1c28fb05202473fb5")
LEDGER = {
    "t100/main_menu/second_tab_sideways_phone.json": (8483, "e6efd77762e391872f855e9e291e3edc2830d9e48fd8a647aba9ef05c5a35347"),
    "t100/main_menu/second_tab_computer.json": (9813, "d25a38548147eb625e4583a8d711bf986f9ec06b1ad93b27573eed982a52bccd"),
    "t100/abandon_confirm/abandon_upright_phone.json": (46068, "96cf922745d5621f03b6cfc532454f877c94599994e047fda70e6ff5c3724732"),
    "t150/abandon_confirm/abandon_upright_phone.json": (47920, "309dd51a1033af6a0cb95b848acac5099f1fddc8bee05d585efbe090d22121c5"),
}
BASE = "research/round7/lead/farm/r2/layouts/"


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--frozen-59", type=Path, default=WORK/"r7/kba_redraw59.py")
    p.add_argument("--incoming", type=Path, default=IN)
    p.add_argument("--out", type=Path, default=RESULT)
    a = p.parse_args()
    sys.dont_write_bytecode = True
    if hashlib.sha256(a.frozen_59.read_bytes()).hexdigest() != H59:
        raise ValueError("Frozen dependency does not bind to REDRAW-59")
    dep = importlib.util.spec_from_file_location("frozen_kba59", a.frozen_59)
    audit = importlib.util.module_from_spec(dep)
    dep.loader.exec_module(audit)
    dependencies = audit.Table()
    _, recs, rasters, _, _, _, _ = audit.bind(audit.A1, audit.A2, dependencies)
    audit.must(not dependencies.faults, "held REDRAW-59 scratch binds no longer equal")

    table = audit.Table()
    tarname = "KBA60 four panel layouts at 833d94a.tar"
    tarpath = a.incoming/tarname
    body = audit.bytes_for(tarpath, PANEL)
    mail = audit.bytes_for(a.incoming/"mail_pp_dec2_0213.txt", MAIL29).decode()
    table.add("A", "MEASURED", tarname, "bytes, SHA-256", PANEL, audit.identity(body))
    table.add("A", "MEASURED", "mail_pp_dec2_0213.txt", "bytes, SHA-256", MAIL29, MAIL29)
    extra = {}
    with tarfile.open(tarpath, "r:") as arc:
        for member in arc:
            path = member.name
            audit.must(member.isfile() and path.startswith(BASE) and path not in extra, path)
            extra[path] = arc.extractfile(member).read()
    audit.must(extra.keys() == {BASE+name for name in LEDGER}, "layout set")
    for path, b in extra.items():
        expect = LEDGER[path.removeprefix(BASE)]
        audit.must(path in mail and str(expect[0]).replace("","") in mail.replace(",", "") and expect[1] in mail, path)
        table.compare("A", path, "archive member bytes and SHA-256 per Mail 29", expect, audit.identity(b))

    first = audit.first_k_rows(audit.KROOT)
    result = []
    for fn, rec in sorted(recs.items(), key=lambda p:p[1]["asked"]["w_pt"]):
        if rec["part"] != "panel.gold":
            continue
        image = rasters[fn]
        cases = audit.case_audit(fn,rec,image,{},None,extra,table)
        audit.must(cases["layout_verified"], fn)
        counts = audit.made_audit(fn,rec,image,cases,first,table)
        c, = cases["cases"]
        record, = rec["cases"]
        result.append(dict(file=fn,case=c,counts=counts["case_counts"],clip=record["clipped_by_a_window"],
                           opacity=record["opacity_in_the_page"], layout=audit.identity(extra[c["source"]])))
    audit.must(len(result)==4, "four actual scratch records")
    table.add("A","UNKNOWN","all four","actual Chromium pixel origin and occlusion",
              note="Named layout arithmetic only, not a composed picture or a new eye verdict.")
    a.out.mkdir(parents=True,exist_ok=True)
    table.write(a.out/"KBA-REDRAW-60 ROOT ONLY A.tsv")
    print(json.dumps(audit.native(dict(faults=table.faults,layouts=result)),indent=2))


if __name__ == "__main__":
    main()
