import json, os, time, urllib.parse, urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

RAW_DIR = "/home/user/workspace/tdr_names/raw"
STORE_JSON = os.path.join(RAW_DIR, "store_results.json")
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
}

with open(STORE_JSON) as f:
    results = json.load(f)

def parse_itunes(raw_body):
    try:
        data = json.loads(raw_body)
        return [
            {
                "name": it.get("trackName", ""),
                "id": it.get("trackId"),
                "url": it.get("trackViewUrl", ""),
                "genre": it.get("primaryGenreName", ""),
            }
            for it in data.get("results", [])[:20]
        ]
    except Exception as e:
        return [{"error": str(e)}]

need = [r for r in results if r["apple"]["status"] != 200]
print(f"Retrying Apple for {len(need)} names...", flush=True)

# Wait 5s first in case rate limit window is cooling
time.sleep(5)

for idx, r in enumerate(need):
    u = r["apple"]["url"]
    success = False
    for attempt in range(4):
        req = urllib.request.Request(u, headers=HEADERS)
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                body = resp.read().decode("utf-8", errors="replace")
                with open(r["apple"]["raw_file"], "w", encoding="utf-8") as f:
                    f.write(body)
                parsed = parse_itunes(body)
                r["apple"]["status"] = resp.status
                r["apple"]["error"] = None
                r["apple"]["hits_count"] = len(parsed)
                r["apple"]["hits"] = parsed
                r["apple"]["checked_at_mt"] = datetime.now(ZoneInfo("America/Boise")).isoformat()
                print(f"[{idx+1}/{len(need)}] OK: {r['name']} ({len(parsed)} hits)", flush=True)
                success = True
                break
        except urllib.error.HTTPError as e:
            print(f"[{idx+1}/{len(need)}] HTTP {e.code} on {r['name']} (attempt {attempt+1})", flush=True)
            if e.code in (403, 429):
                time.sleep(15 * (attempt + 1))
            else:
                r["apple"]["status"] = e.code
                r["apple"]["error"] = f"HTTPError {e.code}"
                break
        except Exception as e:
            print(f"[{idx+1}/{len(need)}] ERR {e} on {r['name']}", flush=True)
            time.sleep(5)
    # Save incrementally
    with open(STORE_JSON, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    time.sleep(3.2)

print("APPLE RETRY COMPLETE", flush=True)
