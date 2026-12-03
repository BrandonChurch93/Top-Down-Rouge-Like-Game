#!/usr/bin/env python3
"""Verify pinned, public raw files before any content is used."""
import concurrent.futures
import csv
import hashlib
import io
from pathlib import Path
import sys
import time
import urllib.parse
import urllib.request

HERE = Path(__file__).resolve().parent
MANIFEST = Path("/home/user/.perplexity/attachments/bad20a8175ad4ded872daaded4c8bce4/KBA-REDRAW-65_main_6f9caf6e_MANIFEST.tsv")
M_SHA = "dc08be24ab2524dab756b4a70d82c48ef50dd20d6abce29417574d976170fbce"
RAW = "https://raw.githubusercontent.com/BrandonChurch93/Top-Down-Rouge-Like-Game/6f9caf6e1112793e6d4023deee9e6136d8287dd5/"
PREFIX = "research/round7/compose/"


def manifest(path=MANIFEST):
    b = Path(path).read_bytes()
    assert hashlib.sha256(b).hexdigest() == M_SHA
    r = list(csv.DictReader(io.StringIO(b.decode()), delimiter="\t")) if not b.startswith(b"#") else list(
        csv.DictReader((v for v in b.decode().splitlines() if not v.startswith("#")), delimiter="\t"))
    assert len(r) == 663 and len({v["repo path"] for v in r}) == 663
    return {v["repo path"].removeprefix(PREFIX): (int(v["bytes"]), v["git blob sha1"]) for v in r}


def verify(data, expected):
    assert (len(data), hashlib.sha1(f"blob {len(data)}\0".encode()+data).hexdigest()) == expected


def fetch(item):
    rel, expected = item
    dst = HERE / "record" / rel
    origin = "held"
    if dst.exists():
        return rel, *expected, hashlib.sha256(held(rel, expected)).hexdigest(), origin
    url = RAW + urllib.parse.quote(PREFIX + rel)
    last = None
    for i in range(3):
        try:
            with urllib.request.urlopen(url, timeout=20) as response:
                data = response.read(expected[0]+1)
            break
        except OSError as err:
            last = err
            time.sleep(i)
    else:
        raise ValueError(f"{rel}: {last}")
    try:
        verify(data, expected)
    except AssertionError as err:
        raise ValueError(f"{rel}: blob/size mismatch; not read") from err
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_bytes(data)
    return rel, *expected, hashlib.sha256(data).hexdigest(), "raw"


def held(rel, expected):
    data = (HERE / "record" / rel).read_bytes()
    try:
        verify(data, expected)
    except AssertionError as err:
        raise ValueError(f"{rel}: blob/size mismatch; not read") from err
    return data


if __name__ == "__main__":
    m = manifest()
    mode = sys.argv[1]
    chosen = m if mode == "all" else {
        p: k for p,k in m.items() if not p.startswith("k-measure/") or len(p.split("/"))==2
    }
    bad = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=16) as pool:
        tasks = [pool.submit(fetch, x) for x in chosen.items()]
        good = []
        for task in concurrent.futures.as_completed(tasks):
            try: good.append(task.result())
            except Exception as err: bad.append(str(err))
    with (HERE / f"FETCH-{mode}.tsv").open("w") as out:
        w = csv.writer(out, delimiter="\t")
        w.writerow(("file", "bytes", "blob_sha1", "sha256", "origin"))
        w.writerows(sorted(good))
    print(f"{mode}: {len(good)} files, {sum(x[1] for x in good)} B; {len(bad)} refusals.")
    for message in sorted(bad):
        print(message, file=sys.stderr)
    if bad: sys.exit(1)
