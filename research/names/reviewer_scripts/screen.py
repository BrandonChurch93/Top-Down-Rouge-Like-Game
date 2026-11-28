import concurrent.futures
import json
import os
import re
import time
import urllib.parse
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

NAMES = [
    # Provided 28
    "Dusk Rider", "Duskrider", "Dusk Lancer", "Dusk Charger",
    "Dusk Errant", "Dusk Vigil", "Dusk Cavalier", "Dusk Oath",
    "Rider of Dusk", "Knight of Dusk", "Ride at Dusk", "Ride Into Dusk",
    "Gloam Knight", "Vesper Knight", "Sundown Knight", "Evenfall Knight",
    "Lone Lancer", "Crimson Vigil", "Crimson Rider", "Oath Rider",
    "Oathrider", "Last Light Rider", "The Long Dusk", "Six Lords Must Fall",
    "Lance and Dusk", "Duskbound", "Dusklance", "Gloamrider",
    # Added 8
    "Ashen Rider", "Sunfall Knight", "Crimson Oath", "Ashen Lancer",
    "Duskward", "Ride to Ash", "Vesper Rider", "Sunfall Lancer",
]

RAW_DIR = "/home/user/workspace/tdr_names/raw"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
}

def slugify(name):
    return re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")

def fetch(url, timeout=15):
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            status = resp.status
            body = resp.read().decode("utf-8", errors="replace")
            return {"status": status, "url": url, "body": body, "error": None}
    except urllib.error.HTTPError as e:
        body = ""
        try:
            body = e.read().decode("utf-8", errors="replace")
        except Exception:
            pass
        return {"status": e.code, "url": url, "body": body, "error": f"HTTPError {e.code}"}
    except Exception as e:
        return {"status": None, "url": url, "body": "", "error": str(e)}

def parse_steam(raw_body):
    try:
        data = json.loads(raw_body)
        items = data.get("items", [])
        return [
            {
                "name": it.get("name", ""),
                "id": it.get("id"),
                "url": f"https://store.steampowered.com/app/{it.get('id')}/" if it.get("id") else "",
            }
            for it in items[:15]
        ]
    except Exception as e:
        return [{"error": str(e)}]

def parse_itunes(raw_body):
    try:
        data = json.loads(raw_body)
        results = data.get("results", [])
        return [
            {
                "name": it.get("trackName", ""),
                "id": it.get("trackId"),
                "url": it.get("trackViewUrl", ""),
                "genre": it.get("primaryGenreName", ""),
            }
            for it in results[:20]
        ]
    except Exception as e:
        return [{"error": str(e)}]

def parse_gplay(raw_body):
    # Extract app titles and links from Google Play HTML
    # Links look like /store/apps/details?id=...
    hits = []
    seen = set()
    # Look for pairs or links with id=
    for m in re.finditer(r'href="(/store/apps/details\?id=[^"&]+)"', raw_body):
        path = m.group(1)
        if path in seen:
            continue
        seen.add(path)
        # Try to find nearby title in a window after the href
        window = raw_body[m.start():m.start()+2500]
        # Google Play often puts title in <span class="DdYX5">Title</span> or aria-label or alt
        title = ""
        tmatch = re.search(r'class="DdYX5">([^<]+)<', window)
        if not tmatch:
            tmatch = re.search(r'class="vWM94c">([^<]+)<', window)
        if not tmatch:
            tmatch = re.search(r'class="UBG7fb"[^>]*><span[^>]*>([^<]+)<', window)
        if not tmatch:
            tmatch = re.search(r'aria-label="([^"]{2,100})"', window)
        if tmatch:
            title = tmatch.group(1)
        else:
            # fallback: extract package id
            title = path.split("id=")[-1]
        hits.append({
            "name": title,
            "url": "https://play.google.com" + path,
        })
        if len(hits) >= 15:
            break
    return hits

def parse_itch(raw_body):
    hits = []
    seen = set()
    # itch.io game cells: <a ... class="title game_link" href="...">Title</a>
    for m in re.finditer(r'<a[^>]*class="[^"]*title game_link[^"]*"[^>]*href="([^"]+)"[^>]*>([^<]+)</a>', raw_body):
        url, title = m.group(1), m.group(2).strip()
        if url in seen:
            continue
        seen.add(url)
        hits.append({"name": title, "url": url})
        if len(hits) >= 15:
            break
    if not hits:
        # Try reversed attribute order
        for m in re.finditer(r'<a[^>]*href="(https://[^"]+\.itch\.io/[^"]+)"[^>]*class="[^"]*title[^"]*"[^>]*>([^<]+)</a>', raw_body):
            url, title = m.group(1), m.group(2).strip()
            if url in seen:
                continue
            seen.add(url)
            hits.append({"name": title, "url": url})
            if len(hits) >= 15:
                break
    return hits

def check_name(name):
    slug = slugify(name)
    q = urllib.parse.quote_plus(name)
    urls = {
        "steam": f"https://store.steampowered.com/api/storesearch/?term={q}&l=english&cc=US",
        "apple": f"https://itunes.apple.com/search?term={q}&entity=software&country=us&limit=50",
        "gplay": f"https://play.google.com/store/search?q={q}&c=apps",
        "itch": f"https://itch.io/search?q={q}",
    }
    res = {"name": name, "slug": slug, "checked_at_mt": datetime.now(ZoneInfo("America/Boise")).isoformat()}
    for k, u in urls.items():
        r = fetch(u)
        # Save raw body
        ext = "json" if k in ("steam", "apple") else "html"
        raw_path = os.path.join(RAW_DIR, f"{slug}_{k}.{ext}")
        with open(raw_path, "w", encoding="utf-8") as f:
            f.write(r["body"])
        parsed = []
        if r["status"] == 200:
            if k == "steam":
                parsed = parse_steam(r["body"])
            elif k == "apple":
                parsed = parse_itunes(r["body"])
            elif k == "gplay":
                parsed = parse_gplay(r["body"])
            elif k == "itch":
                parsed = parse_itch(r["body"])
        res[k] = {
            "status": r["status"],
            "error": r["error"],
            "url": u,
            "raw_file": raw_path,
            "hits_count": len(parsed),
            "hits": parsed,
        }
        time.sleep(0.15)
    return res

def main():
    results = []
    # Use 4 workers to be fast yet avoid rate limiting
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futs = {ex.submit(check_name, n): n for n in NAMES}
        for fut in concurrent.futures.as_completed(futs):
            r = fut.result()
            results.append(r)
            print(f"Done: {r['name']} | steam:{r['steam']['status']}({r['steam']['hits_count']}) apple:{r['apple']['status']}({r['apple']['hits_count']}) gplay:{r['gplay']['status']}({r['gplay']['hits_count']}) itch:{r['itch']['status']}({r['itch']['hits_count']})", flush=True)
    # Preserve original order
    order = {n: i for i, n in enumerate(NAMES)}
    results.sort(key=lambda x: order[x["name"]])
    with open(os.path.join(RAW_DIR, "store_results.json"), "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    print("ALL DONE")

if __name__ == "__main__":
    main()
