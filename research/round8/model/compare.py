#!/usr/bin/env python3
"""Compare two outputs of the balance model line by line, up to the line `Settings used:`.

Usage: python3 compare.py <plan output> <other output> [--full]
Prints the count of lines that differ, and each pair (cut to 230 characters unless --full).
"""
import sys

a = open(sys.argv[1], encoding="utf-8").read().split("\n")
b = open(sys.argv[2], encoding="utf-8").read().split("\n")
full = "--full" in sys.argv


def head(x):
    for i, l in enumerate(x):
        if l.startswith("Settings used:"):
            return x[:i]
    return x


ha, hb = head(a), head(b)
print("lines before Settings used:", len(ha), len(hb))
n = 0
for i in range(max(len(ha), len(hb))):
    la = ha[i] if i < len(ha) else "<none>"
    lb = hb[i] if i < len(hb) else "<none>"
    if la != lb:
        n += 1
        if full:
            print(f"L{i+1}\n  plan: {la}\n  this: {lb}")
        else:
            print(f"L{i+1}\n  plan: {la[:230]}\n  this: {lb[:230]}")
print("lines that differ before Settings used:", n)
sa = [l for l in a[len(ha):] if l.strip()]
sb = [l for l in b[len(hb):] if l.strip()]
only_b = [l for l in sb if l not in sa]
only_a = [l for l in sa if l not in sb]
print("settings lines only in the plan output:", only_a)
print("settings lines only in this output:", only_b)
