"""Append authored t2 evidence without changing any existing reviewer verdict or take."""
import json
from pathlib import Path
S=Path(__file__).resolve().parents[1]
reports={
2:{2:"Complete helper line including time.; MIGHT detail populated and 1,997/1,600 visible. All tagged touch frames and sampled type pass."},
3:{1:"Bottom tagged REFUND/BUY both 74.7 pt. 0.4615 shape; tagged reach/text pass. Ranked MIGHT row still reads 2,800; pinned card shows current/next effects and Need 803 more gold.",
   4:"All three singles, 13,021, 5/5, Owned, +50%, All ranks bought and grey BUY present. Singles descriptions 19.1–21.0 pt. Status line All ranks bought measures 13.8 pt, below the conservative 14 pt description tag but above 11 pt ordinary status floor."},
4:{1:"REFUND/BUY both 60.0 pt; Rank 1 of 5 current/next line 17.8 pt.",
   2:"Pinned and modal buttons 61.4 pt height; helper is exact across two lines, cap-estimated 15.8 and 14.5 pt.",
   3:"Back 57.7 pt high, modal buttons 63.7 pt, pinned buttons 61.4 pt, partially revealed first rank frame 51.2 pt. Both refund paragraphs visually complete. Covering modal means runtime unavailable and hidden rows unmeasured.",
   4:"REFUND/BUY 57.2 pt; all three singles cards 62.8–70.6 pt; descriptions 17.9–18.5 pt; status 20.4 pt. 13,021, five pips and 5/5, Owned, +50% and disabled BUY visually present."}}
for d,ms in reports.items():
    p=S/f"tests/UI72-{d}.json"
    o=json.loads(p.read_text())
    out=[]
    for m,comment in ms.items():
        n=f"UI72-{d}_m{m}_t2"
        b=json.loads((S/f"tests/boxes/{n}.json").read_text())["measured"]
        out.append(dict(picture=n,what="MEASURED author readback, not desk choice",
                        source_t1_kept=True,generation_count_this_fault=1,
                        copy_read=comment,runtime_scroll="UNKNOWN",
                        size=b["size"],shape=b["shape"],numeric_fails=b["fails"],
                        boxes=f"r6/tests/boxes/{n}.json"))
    o["written_retakes"]=out
    p.write_text(json.dumps(o,indent=2,ensure_ascii=False)+"\n")
