"""Distinguish locally staged archives from actually transferred pictures."""
from pathlib import Path
import json
S=Path(__file__).resolve().parents[1]
p=S/"outbox/sent.json"
d=json.loads(p.read_text())
untransferred={
    "AT154-1_retired_crimson","AT154_mark_faults","AT156-1_G8_projected",
    "AT105-3_plate1_t3_written_fault","AT129_ground_relay","AT132_ground_relay",
}
d={name:pack for name,pack in d.items() if pack not in untransferred}
for i in range(1,6): d[f"AT108-4_m{i}_t2"]="AT108_W4_t2"
d["AT171-2_m1_t2"]="AT171_W4_t2"
p.write_text(json.dumps(d,indent=0)+"\n")
