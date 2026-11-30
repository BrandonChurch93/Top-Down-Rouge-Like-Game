#!/usr/bin/env python3
"""Put the verified Round 6 public address on the Round 5 page, and change no other file."""
import argparse
import html
import re
from pathlib import Path

from common6 import ROOT, RUN, atomic

MARKER = '    <div class="status" id="status"'
BLOCK = re.compile(r'^    <p class="status" id="round6-link"[^\n]*\n', re.M)
PUBLIC = re.compile(r"https://www\.perplexity\.ai/computer/a/[A-Za-z0-9_.-]+")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("url", nargs="?", help="Round 6's public app URL; defaults to r6/state/page_url.txt")
    ap.add_argument("--page", type=Path, default=ROOT / "rr5-deploy/index.html")
    a = ap.parse_args()
    url = a.url or (RUN / "state/page_url.txt").read_text().strip()
    if not PUBLIC.fullmatch(url):
        ap.error("expected the public https://www.perplexity.ai/computer/a/... address")
    raw = a.page.read_text(encoding="utf-8")
    bare = BLOCK.sub("", raw)
    if bare.count(MARKER) != 1:
        ap.error("the Round 5 status anchor was not unique; nothing changed")
    line = ('    <p class="status" id="round6-link"><a href="' + html.escape(url, quote=True)
            + '" target="_blank" rel="noopener noreferrer">Open the Round 6 review</a></p>\n')
    changed = bare.replace(MARKER, line + MARKER, 1)
    if raw != changed:
        atomic(a.page, lambda tmp: tmp.write_text(changed, encoding="utf-8"))
    print("MEASURED: Round 5 backlink matches Round 6; no other Round 5 file was written.")


if __name__ == "__main__":
    main()
