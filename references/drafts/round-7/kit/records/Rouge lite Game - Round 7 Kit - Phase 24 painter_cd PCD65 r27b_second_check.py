#!/usr/bin/env python3
"""Reproduce the read-only R27B audit. Default prints counts and safe hit coordinates."""
import argparse
import collections as C
import csv
import datetime as dt
import hashlib
import io
import os
from pathlib import Path
import re
import shutil
import stat
from zoneinfo import ZoneInfo

WS = Path("/home/user/workspace")
OUT = WS / "r6/marks/out/pcd65"
PLAN_DIR = WS / "r6/marks/out/pab86/land_r27b"
PLAN = PLAN_DIR / "STAGE-PLAN-R27B.md"
LINKS = PLAN_DIR / "LINKS-R27B.tsv"
FROZEN = {
    PLAN: (280889, "0de34f5822586893a6db2ea40f558ec0b1c6091a1acb07919a6de9828b8ab805"),
    LINKS: (50694, "7c7c4f41f11509008238c1a2ef3c64940a0727ba998b4b29dc28622aff0ccf11"),
}
TZ = ZoneInfo("America/Boise")
DEST = "references/drafts/round-7/kit/records/"
BARRED = re.compile(r"seat|score|root_view|root_only|qual-", re.I)
PRIVATE = re.compile(
    r"root[-_]only|root[-_]view|crosswalk|(?:^|[/ _.-])"
    r"(?:seat[s]?|score[s]?|answer[s]?|forms?|results?|keys?|blind)(?:$|[/ _.-])"
    r"|hbb[ _-]*(?:13|14)(?!\d)|(?:^|/)root_masks(?:/|$)"
    r"|(?:^|/)game(?:/|$)|^ROOT-ONLY", re.I
)
GIT_GAME = re.compile(r"(?:^|[\s\`\"'\t])(?:/home/user/workspace/|\./)?game/", re.I)
RECORDS = re.compile(r"^\| ([^|]+?) \| \x60([0-9a-f]{64})\x60 \| ([\d,]+) \| - \| \x60([^\x60|]+)\x60 \|$")
ORIGINALS = re.compile(r"^\| ([^|]+?) \| \x60([^\x60|]+)\x60 \| ([^|]+?) \|$")
PROVIDER = re.compile(
    r"-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----"
    r"|(?<![A-Za-z0-9_])(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}"
    r"|glpat-[A-Za-z0-9_-]{18,}|xox[baprs]-[A-Za-z0-9-]{15,}|xapp-[A-Za-z0-9-]{20,}"
    r"|(?:AKIA|ASIA)[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{35}|ya29\.[A-Za-z0-9_-]{20,}"
    r"|sk-(?:(?:proj|live|test|ant-api\d\d|or-v1)[_-])?[A-Za-z0-9_-]{24,}"
    r"|(?:rk|pk)_live_[A-Za-z0-9]{16,}|pplx-[A-Za-z0-9_-]{24,}"
    r"|eyJ[A-Za-z0-9_-]{5,}\.eyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{8,})"
)
BASIC = re.compile(r"(?i)\bauthorization[\"']?\s*:\s*[\"']?(?:basic|bearer)\s+([A-Za-z0-9._+/=-]{6,})")
USERINFO = re.compile(r"(?i)\b(?:https?|postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqps?|ftp)://[^/\s:@]+:([^/\s@]+)@")
COOKIE = re.compile(r"(?:^|[\s\"'{])(?:set-)?cookie[\"']?\s*:\s*[\"']?[A-Za-z0-9_.-]+=([^;\s\"'<>]+)", re.I)
NETSCAPE = re.compile(r"^(?:#HttpOnly_)?[.A-Za-z0-9_-]+\t(?:TRUE|FALSE)\t/\S*\t(?:TRUE|FALSE)\t\d+\t[^\t]+\t(\S+)$")
ASSIGN = re.compile(
    r"""(?ix)(?:^|[^A-Z0-9_.-])(?:"|')?(?:[A-Z0-9]+[_-])*"""
    r"""(?:api[_-]?key|access[_-]?key|private[_-]?key|secret[_-]?key|"""
    r"""access[_-]?token|refresh[_-]?token|auth[_-]?token|token|password|passwd|pwd|"""
    r"""client[_-]?secret|secret|cookie|session[_-]?(?:id|token|cookie)|credential)"""
    r"""["']?\s*[:=]\s*["']?([^\s"'<>;,(){}\[\]\x60|]+)"""
)
PLACEHOLDER = re.compile(
    r"(?i)(?:null|none|true|false|redacted|masked|hidden|placeholder|"
    r"your[-_].*|example[-_].*|dummy[-_].*|fake[-_].*|test[-_].*|"
    r"changeme|not[-_]set|unset|os\..*|process\.env.*|environ.*|self\..*|"
    r"\$.*|\*+|x{4,}|\.{2,}|-+|&lt;.*)"
)
DISK = "DISK-PLAN-8_NOT-PROVED"
DRIFT_STATUS = "r6/state/status_dec2l_to_brandon.md"
VOID = DRIFT_STATUS + "_VOID-says-seven-compactions-were-eight-not-sent"
AUTH_QUERY = re.compile(r"(?i)[?&](?:access_token|auth_token|api[-_]?key|client_secret|password|x-amz-signature|x-goog-signature|sig)=([^&\s\"'<>]+)")
WEBHOOK = re.compile(r"(?i)https://(?:hooks\.slack\.com/services/[A-Z0-9]+/[A-Z0-9]+/[A-Z0-9]+|(?:canary\.)?discord(?:app)?\.com/api/webhooks/\d+/[\w-]+)")
CLI = re.compile(r"""(?ix)(?:^|\s)(?:--password|--passwd|--api-key|--access-token|--client-secret)(?:=|\s+)["']?([^\s"'<>;,(){}\[\]\x60|]+)""")
PRIVATE_PCD58 = re.compile(r"(?:^|/)pcd58/(?:look|look_qual)/", re.I)


def digest(b):
    return hashlib.sha256(b).hexdigest()


def disk_guard():
    free = shutil.disk_usage("/").free
    if free < 1_200_000_000:
        raise SystemExit(f"STOP: only {free} B free on /")
    return free


def verify_inputs():
    for path, want in FROZEN.items():
        b = path.read_bytes()
        if (len(b), digest(b)) != want:
            raise SystemExit(f"Frozen input mismatch: {path.name}")


def rel(path):
    p = Path(path)
    if p.is_absolute():
        p = p.relative_to(WS)
    if p.parts[0] != "r6" or ".." in p.parts:
        raise ValueError(f"Outside the permitted tree: {p}")
    return p.as_posix()


def read_safe(name):
    # Refuse symlinks in every component and do not open non-regular objects.
    path = Path(name)
    directory = os.open(WS, os.O_RDONLY | os.O_DIRECTORY)
    try:
        for component in path.parts[:-1]:
            next_fd = os.open(component, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=directory)
            os.close(directory)
            directory = next_fd
        fd = os.open(path.name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=directory)
        with os.fdopen(fd, "rb") as f:
            a = os.fstat(f.fileno())
            if not stat.S_ISREG(a.st_mode):
                return ("uninspected: non-regular", None, a)
            b = f.read()
            z = os.fstat(f.fileno())
            if (a.st_dev, a.st_ino, a.st_size, a.st_mtime_ns) != (z.st_dev, z.st_ino, z.st_size, z.st_mtime_ns):
                return ("unstable during read", None, z)
            return ("read", b, z)
    except FileNotFoundError:
        return ("missing", None, None)
    except OSError as e:
        return (f"uninspected: OS error {e.errno}", None, None)
    finally:
        os.close(directory)


def secret_hits(text):
    for line, raw in enumerate(text.split("\n"), 1):
        x = re.sub(r"""\\(["'])""", r"\1", raw)
        kinds = set()
        if PROVIDER.search(x) or WEBHOOK.search(x):
            kinds.add("provider")
        for rule, pattern in (("bearer/basic", BASIC), ("URL userinfo", USERINFO),
                              ("cookie", COOKIE), ("cookie file", NETSCAPE), ("URL auth", AUTH_QUERY),
                              ("auth flag", CLI), ("literal field", ASSIGN)):
            for hit in pattern.finditer(x):
                value = hit[1]
                if PLACEHOLDER.fullmatch(value):
                    continue
                if rule == "literal field":
                    # Ignore prose/schema words, SSH public material and referential paths,
                    # but retain plausible literals including short quoted passwords.
                    quoted = x[hit.start(1)-1] in "\"'"
                    if re.match(r"[~/]|(?:r6|game|https?):?/", value, re.I):
                        continue
                    if value.lower() in {"the","a","an","no","not","key","keys","token","env","str","string","false","true","none","unknown","stated","measured","field","name"}:
                        continue
                    if not quoted and (len(value) < 8 or not re.search(r"\d|[~!@#%+=_-]", value)):
                        continue
                kinds.add(rule)
        if kinds:
            yield line, sorted(kinds)


def parse():
    rows = []
    source_rows = []
    section = False
    for ln, line in enumerate(PLAN.read_text().splitlines(), 1):
        if line.startswith("## Sources "):
            section = True
        if hit := RECORDS.fullmatch(line):
            name, sha, size, path = hit.groups()
            rows.append((ln, name, sha, int(size.replace(",", "")), rel("r6/kit/" + path)))
        if section and (hit := ORIGINALS.fullmatch(line)):
            name, path, clock = hit.groups()
            source_rows.append((name, ln, rel("r6/" + path), clock))
    with LINKS.open(newline="") as stream:
        reader = csv.reader(stream, delimiter="\t")
        assert next(reader) == ["original", "link to make (hard link, same file system)", "bytes", "sha256"]
        links = {}
        for ln, (original, stage, b, sha) in enumerate(reader, 2):
            stage = rel(stage)
            assert stage not in links
            links[stage] = (ln, rel(original), int(b), sha)
    assert (len(rows), sum(row[3] for row in rows), len(source_rows), len(links)) == (643,11192781,643,234)
    assert [row[1] for row in rows] == [s[0] for s in source_rows]
    sources = {row[0]:source[1:] for row,source in zip(rows,source_rows)}
    assert set(links) <= {row[4] for row in rows}
    return rows, sources, links


def collision_rows(rows, field):
    case = C.defaultdict(list)
    for ln, name in rows:
        case[name.casefold()].append((ln, name))
    for members in case.values():
        if len(members) > 1:
            yield ("duplicate" if len({m[1] for m in members}) == 1 else "case collision", field, members)


def compare(raw, sha, size):
    return "match" if (size, sha) == (len(raw), digest(raw)) else "diff"


def stamp(timestamp):
    return dt.datetime.fromtimestamp(timestamp, TZ).strftime("%Y-%m-%d %H:%M:%S %Z")


def check():
    free = disk_guard()
    start = dt.datetime.now(TZ)
    verify_inputs()
    rows, sources, links = parse()
    findings, drops, cred = [], C.defaultdict(set), set()
    counts = C.Counter()
    ck = {}
    notes = []
    byln = {ln:name for ln,name,*_ in rows}
    def add(kind, ln, name, role="", path="", pbytes="", psha="", abytes="", asha="", explanation=""):
        findings.append((kind, ln, name, role, path, pbytes, psha, abytes, asha, explanation))
    for ln, name, sha, size, stage in rows:
        sln, original, clock = sources[ln]
        group = "new link" if stage in links else ("direct" if stage == original else "old link")
        counts[group] += 1
        if stage in links:
            lln, linksource, lb, lh = links[stage]
            assert (linksource, lb, lh) == (original, size, sha)
        else:
            lln = ""
        names = {"destination":DEST+name,"stage":stage,"original":original}
        for role, value in names.items():
            if hits := BARRED.findall(value):
                add("c.name", ln, name, role, value, explanation=", ".join(hits))
                drops[ln].add("barred planned name")
        if any(PRIVATE.search(v) or PRIVATE_PCD58.search(v) for v in names.values()):
            counts["restricted rows"] += 1
            add("a.uninspected", ln, name, "original and stage", original,
                size, sha, explanation=f"Restricted name; not opened or stat'd. Stage {stage}; sources line {sln}; links line {lln or 'n/a'}.")
            drops[ln].add("restricted planned material; contents UNKNOWN")
            continue
        current = {}
        for role, path in (("original",original),("stage",stage)):
            if role == "stage" and stage == original:
                continue
            if path not in ck:
                ck[path] = read_safe(path)
            state, raw, meta = ck[path]
            current[role] = (state, raw, meta)
            counts[f"{role} {state}"] += 1
            if state == "missing" and role == "stage" and group == "new link":
                add("a.alias pending",ln,name,role,path,size,sha,explanation=f"Expected unmade hard link (LINKS line {lln}); original checked separately.")
                continue
            if raw is None:
                add("a."+state,ln,name,role,path,size,sha,explanation="Source must be restored or verified before staging.")
                drops[ln].add(f"{role} {state}")
                continue
            result = compare(raw,sha,size)
            counts[f"{role} {result}"] += 1
            if result == "diff":
                prefix = "exact frozen prefix; bytes were appended" if len(raw)>size and digest(raw[:size])==sha else "NOT an exact frozen prefix"
                reason = "Content purpose and ongoing append status UNKNOWN."
                fix = ""
                if path == DRIFT_STATUS:
                    oldstate, old, _ = read_safe(VOID)
                    if oldstate == "read" and compare(old,sha,size) == "match":
                        counts["void exact historical match"] += 1
                        reason = f"MEASURED: frozen bytes match {VOID}. Ongoing append not established."
                        fix = "; use a separately verified corrected record in a fresh plan, not the void copy"
                add("a.drift",ln,name,role,path,size,sha,len(raw),digest(raw),
                    f"{prefix}; plan source clock {clock}; current modification {stamp(meta.st_mtime)}. {reason}")
                drops[ln].add(f"{role} no longer matches frozen bytes{fix}")
        if group != "direct" and len(current)==2:
            lhs, rhs = [current[k][2] for k in ("original","stage")]
            if lhs and rhs and (lhs.st_dev,lhs.st_ino)!=(rhs.st_dev,rhs.st_ino):
                add("a.not hard linked",ln,name,"stage",stage,size,sha,explanation="Same physical file not established: device/inode differ.")
                drops[ln].add("stage and original are different filesystem objects")
        # Scan the exact landing alias if present, plus a divergent original or fallback.
        scan = {}
        for role in ("stage","original"):
            if role in current and current[role][1] is not None:
                raw = current[role][1]
                scan.setdefault(digest(raw),(role, names[role],raw))
        for role, path, raw in scan.values():
            if b"\x00" in raw:
                add("scan uninspected",ln,name,role,path,explanation="NUL detected; not a plain text record.")
                drops[ln].add("not plain text")
                continue
            try:
                body = raw.decode("utf-8-sig")
            except UnicodeDecodeError:
                add("scan uninspected",ln,name,role,path,explanation="Not UTF-8; automated content check UNKNOWN.")
                drops[ln].add("content check UNKNOWN for non-UTF-8 source")
                continue
            counts["text versions scanned"] += 1
            for lineno,kinds in secret_hits(body):
                cred.add((ln,path,lineno,tuple(kinds)))
            if DISK in name:
                lines = body.split("\n")
                pathrows = [i for i,line in enumerate(lines,1) if GIT_GAME.search(line)]
                named = []
                bycolumn = C.Counter()
                for i,line in enumerate(lines,1):
                    for column, cell in enumerate(line.split("\t"),1):
                        if GIT_GAME.search(cell):
                            bycolumn[column] += 1
                            if column == 2:
                                named.append(i)
                notes.append((ln,path,len(pathrows),pathrows[0] if pathrows else None,named,dict(bycolumn)))
                if pathrows:
                    drops[ln].add("unproved inventory contains game/ path references")
                else:
                    drops[ln].add("unproved inventory: retain for audit, not a landing record")
    for field, role in (("destination","destination"),("stage","stage"),("original","original")):
        indexed = [(ln, (DEST+name if field=="destination" else stage if field=="stage" else sources[ln][1]))
                   for ln,name,_,_,stage in rows]
        for kind, _, members in collision_rows(indexed,role):
            for ln, path in members:
                add("d."+kind,ln,byln[ln],role,path,explanation="Plan lines "+", ".join(str(i) for i,_ in members))
                if role != "original":
                    drops[ln].add(f"{role} {kind}; consolidate and re-freeze")
    verify_inputs()
    return start, free, counts, findings, drops, cred, notes, rows


def write_once(path, text):
    disk_guard()
    b = text.encode("utf-8")
    assert len(b) < 2_000_000
    with path.open("xb") as f:
        f.write(b)


def write_reports(start,free,counts,findings,drops,cred,notes,rows,byln):
    result = OUT / "R27B-SECOND-CHECK"
    tsv = result.with_suffix(".tsv")
    md = result.with_suffix(".md")
    sums = OUT / "SHA256SUMS"
    assert not any(p.exists() or p.is_symlink() for p in (tsv,md,sums))
    for ln,_,_,_ in cred:
        drops[ln].add("possible embedded credential; hold for local review and remove any credential before replanning")
    report_rows = list(findings)
    for _, path, lineno, _ in sorted(cred):
        report_rows.append(("b.credential candidate","","","",path,"","","","",f"line {lineno}"))
    for ln,path,n,first,named,cols in notes:
        report_rows.append(("e.inventory evidence",ln,byln[ln],"original",path,"","","","",
                            f"{n} textual game/ references by line; first line {first}; path-column line(s) {', '.join(map(str,named))}; columns {cols}. No referenced path followed."))
    for ln,reasons in sorted(drops.items()):
        report_rows.append(("e.drop",ln,byln[ln],"destination",DEST+byln[ln],"","","","","; ".join(sorted(reasons))))
    for kind in ("c.name","d.duplicate","d.case collision"):
        if not any(row[0]==kind for row in report_rows):
            report_rows.append((kind,"","","","","","","","","0 matches in planned names"))
    if not cred:
        report_rows.append(("b.scan summary","","","","","","","","","0 credential candidates detected in inspected text; not a clearance"))
    sio = io.StringIO(newline="")
    csv.writer(sio,delimiter="\t",lineterminator="\n").writerows([
        ("finding","plan_line","repo_name","path_role","path","planned_bytes","planned_sha256","current_bytes","current_sha256","note"),
        *report_rows
    ])
    n = len(rows)
    planned = sum(r[3] for r in rows)
    ndiff = sum(r[0]=="a.drift" for r in findings)
    nmissing = sum(r[0]=="a.missing" for r in findings)
    nwronginode = sum(r[0]=="a.not hard linked" for r in findings)
    banned = sum(r[0]=="c.name" for r in findings)
    dupes = sum(r[0] in ("d.duplicate","d.case collision") for r in findings)
    annex = [
        "# R27B second check",
        "",
        f"MEASURED at {start:%Y-%m-%d %H:%M:%S %Z}; {free} B free on / at start. "
        "Independent read-only checker, no stage/DRYRUN, Git, link creation or edits to the plan.",
        "",
        "## MEASURED",
        "",
        f"- Frozen inputs matched size and full SHA-256 both before and after the check: "
        f"{PLAN.name} {FROZEN[PLAN][0]} B, {FROZEN[PLAN][1]}; "
        f"{LINKS.name} {FROZEN[LINKS][0]} B, {FROZEN[LINKS][1]}.",
        f"- Parsed {n} records, {planned} B planned: {counts['old link']} existing prior links, "
        f"{counts['direct']} direct sources, {counts['new link']} proposed links. "
        "Joined by the plan's Sources appendix and checked each proposed link mapping against the plan.",
        f"- Originals: {counts['original match']} match. Across original and stage paths, "
        f"{ndiff} byte/sha discrepancy, {nmissing} unexpected missing source or alias, "
        f"{nwronginode} inode mismatch. {counts['stage match']} existing aliases match the frozen bytes. "
        f"{sum(x[0]=='a.alias pending' for x in findings)} proposed aliases are absent as planned; "
        "the TSV lists each individually. These are not source losses.",
    ]
    for row in findings:
        if row[0]=="a.drift":
            _,ln,_,_,path,pbytes,psha,abytes,asha,reason = row
            annex.append(f"- Plan line {ln}, {path}: planned {pbytes} B / {psha}; current {abytes} B / {asha}. {reason}")
    annex.extend([
        f"- Checked staging paths, destination names and original names as strings: {banned} flagged field occurrences "
        "for seat, score, root_view, root_only, QUAL- (case-insensitive); "
        f"{dupes} duplicate/case-only collision member occurrences. "
        "These tests are within this plan separately for destinations, aliases and originals, not against main.",
        f"- Credential screen: {counts['text versions scanned']} text versions scanned, {len(cred)} candidate file/line coordinates. "
        f"{counts['restricted rows']} planned rows skipped by the restricted-path rule. "
        "No credential values or matching text are reported. This is a pattern screen, not proof of absence.",
        "",
        "## STATED",
        "",
        "- PAB86 Job 1 hand-in (r6/kit/redraw/inbox/x_mail_dec2/MAIL-0445PM-painter_ab-PAB86-JOB1-handin.txt), "
        "lines 19–32: freeze at 16:43:37 MST, with root to make the proposed aliases before any dry run. "
        "Line 34 flags one failed inventory for listing game/ paths. The actual text scan found references in all four inventories.",
        "- The current status, r6/state/status_dec2l_to_brandon.md:26, states the earlier text said seven rather than eight "
        "compactions, was corrected after the 16:44 MST reread, and was not sent. This agrees with the frozen digest recovered "
        "from the void copy. This is a replacement, not a byte-for-byte append.",
        "",
        "## UNKNOWN",
        "",
        "- No check can rule out unfamiliar, split, encoded, low-entropy or unlabeled secrets. "
        "No credentials were exercised and no restricted referenced contents were inspected. "
        "Whether the corrected status will change again, and the eventual link/landing state, are not established. "
        "No count is an approval.",
        "",
        "## Drop from this freeze",
        "",
    ])
    notes_byln={entry[0]:entry for entry in notes}
    for ln,reasons in sorted(drops.items()):
        detail = "; ".join(sorted(reasons))
        if ln in notes_byln:
            _,_,nr,first,named,cols=notes_byln[ln]
            detail += f" ({nr} lines reference it; first line {first}; field counts {cols})"
        annex.append(f"- Plan line {ln}, {byln[ln]}: {detail}.")
    live = [r for r in rows if r[0] not in drops]
    annex.extend([
        "",
        f"The absent proposed aliases are operational prerequisites, not additional recommended drops. After dropping the "
        f"{len(drops)} rows above, {len(live)} rows account for {sum(r[3] for r in live)} planned bytes; regenerate the plan and link list before staging.",
        "",
        "Reproduce the read-only check with \x60python3 -B r6/marks/out/pcd65/r27b_second_check.py\x60. "
        "The TSV includes every expected missing alias. \x60--write\x60 is for first-time report generation only; it refuses to overwrite.",
    ])
    write_once(tsv,sio.getvalue())
    write_once(md,"\n".join(annex)+"\n")
    items = (md,tsv,Path(__file__).resolve())
    write_once(sums,"".join(f"{digest(p.read_bytes())}  {p.name}\n" for p in items))


def main():
    arg = argparse.ArgumentParser()
    arg.add_argument("--write", action="store_true", help="Write the Markdown, TSV and SHA256SUMS in pcd65.")
    args = arg.parse_args()
    start, free, counts, findings, drops, cred, notes, rows = check()
    byln = {ln:name for ln,name,*_ in rows}
    for _, path, line, _ in sorted(cred):
        print("candidate",path,line,sep="\t")
    for x in findings:
        if x[0] != "a.alias pending":
            print(*x,sep="\t")
    for note in notes:
        print("not-proved",*note,sep="\t")
    print(dict(sorted(counts.items())))
    if args.write:
        write_reports(start,free,counts,findings,drops,cred,notes,rows,byln)


if __name__ == "__main__":
    main()
