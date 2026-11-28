"""Tripo v3 planning/client. Dry-run by default; live use needs separate approval."""
import argparse
import json
import os
import shutil
import sys
import time
from pathlib import Path
from urllib.parse import quote, urlsplit

import requests

BASE = "https://openapi.tripo3d.ai/v3"
VIEWS = ("front", "left", "back", "right")
H_MODELS = ("v3.1-20260211", "v3.0-20250812", "v2.5-20250123")
P_MODELS = ("P2-20260801", "P1-20260311")
RIG_TYPES = ("biped", "quadruped", "hexapod", "octopod", "avian",
             "serpentine", "aquatic", "others")
SUFFIXES = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}


class Tripo:
    def __init__(self, *, live=False, poll_timeout=900):
        self.live, self.poll_timeout = live, poll_timeout
        self.key = os.environ.get("TRIPO_API_KEY") if live else None
        if live and not self.key:
            raise ValueError("Live mode requires TRIPO_API_KEY in the environment.")

    def api(self, method, path, *, body=None, file=None):
        if not self.live:
            print(f"{method} {BASE}{path}")
            print("  Authorization: Bearer <TRIPO_API_KEY>")
            if body is not None:
                print("  Content-Type: application/json")
                print("  " + json.dumps(body, separators=(",", ":")))
            if file is not None:
                print(f"  Content-Type: multipart/form-data; boundary=<generated>")
                print(f"  file=@{file};type={SUFFIXES[file.suffix.lower()]}")
            return {}
        headers = {"Authorization": f"Bearer {self.key}"}
        params = {"headers": headers, "timeout": (10, 60), "allow_redirects": False}
        if body is not None:
            params["json"] = body
        try:
            if file is None:
                res = requests.request(method, BASE + path, **params)
            else:
                with file.open("rb") as fh:
                    part = (file.name, fh, SUFFIXES[file.suffix.lower()])
                    res = requests.request(method, BASE + path, files={"file": part}, **params)
        except requests.RequestException:
            raise RuntimeError(f"{method} {path}: network error; do not blindly retry a POST.") from None
        try:
            data = res.json()
        except ValueError:
            data = {}
        if not 200 <= res.status_code < 300 or data.get("code") != 0:
            code = data.get("code")
            raise RuntimeError(f"{method} {path}: HTTP {res.status_code}, API code "
                               f"{code if type(code) is int else 'unknown'}.")
        return data["data"]

    def balance(self, label):
        data = self.api("GET", "/account/balance")
        if self.live:
            print(f"{label}: {float(data['balance']):.2f} available, "
                  f"{float(data['frozen']):.2f} frozen credits")
        else:
            print(f"  {label}: not queried")
        return data

    def upload_image(self, path):
        path = Path(path)
        if path.suffix.lower() not in SUFFIXES:
            raise ValueError(f"Multipart upload requires PNG or JPEG: {path}")
        if self.live and (not path.is_file() or not 0 < path.stat().st_size <= 20_000_000):
            raise ValueError(f"Expected existing nonempty image no larger than 20 MB: {path}")
        return self.api("POST", "/files", file=path).get("file_token", f"<file_token:{path.name}>")

    def task(self, endpoint, payload, name):
        response = self.api("POST", endpoint, body=payload)
        if self.live:
            task_id = response["task_id"]
            print(f"Created {name}: {task_id}", flush=True)
            return task_id
        return f"<task_id:{name}>"

    def image_to_model(self, token, model=H_MODELS[0], *, texture=True):
        return self.task("/generation/image-to-model", {
            "input": token, "model": model, "texture": texture, "pbr": texture,
            **({"texture_quality": "standard"} if texture and model != H_MODELS[2] else {})
        }, "generation")

    def multiview_to_model(self, views, model=H_MODELS[0], *, texture=True):
        if not set(views) <= set(VIEWS) or "front" not in views or len(views) < 2:
            raise ValueError("Multiview requires front and at least one of left, back, right.")
        return self.task("/generation/multiview-to-model", {
            "inputs": [{k: views[k]} for k in VIEWS if k in views], "model": model,
            "texture": texture, "pbr": texture,
            **({"texture_quality": "standard"} if texture and model != H_MODELS[2] else {})
        }, "generation")

    def rig_check(self, model_id):
        return self.task("/animations/rig-check", {"input": model_id}, "rig-check")

    def auto_rig(self, model_id, rig_type, *, spec="tripo", out_format="glb"):
        if rig_type not in RIG_TYPES:
            raise ValueError("Invalid rig type")
        version = "v3.0-20260909" if rig_type in ("biped", "others") else "v2.5-20260210"
        return self.task("/animations/rig", {
            "input": model_id, "model": version, "rig_type": rig_type,
            "out_format": out_format, **({"spec": spec} if rig_type == "biped" else {})
        }, "rig")

    def retarget(self, rig_id, animation, *, out_format="glb"):
        return self.task("/animations/retarget", {
            "input": rig_id, "animation": animation, "out_format": out_format,
            "animate_in_place": True
        }, "retarget")

    def poll(self, task_id):
        endpoint = "/tasks/" + (quote(task_id, safe="") if self.live else task_id)
        if not self.live:
            self.api("GET", endpoint)
            print("  Repeat at 2 s intervals until success, error, or timeout.")
            return {"model_url": f"<{task_id}.output.model_url>"}
        deadline = time.monotonic() + self.poll_timeout
        while time.monotonic() < deadline:
            task = self.api("GET", endpoint)
            status = task.get("status")
            if status == "success":
                print(f"{task_id}: success; {float(task.get('credits_consumed') or 0):.2f} credits if reported")
                return task.get("output", {})
            if status in {"failed", "cancelled", "banned", "expired"}:
                code = task.get("error_code")
                raise RuntimeError(f"{task_id}: {status} (code {code if type(code) is int else 'unknown'})")
            time.sleep(2)
        raise RuntimeError(f"Timed out waiting for {task_id}; resume polling rather than resubmitting.")

    def download(self, result, destination):
        url = result.get("model_url")
        if not self.live:
            print(f"GET {url}  [no Authorization header] -> {destination}")
            return
        if not url or urlsplit(url).scheme != "https":
            raise RuntimeError("No valid HTTPS model URL in task result.")
        destination = Path(destination)
        dest_ext, remote_ext = destination.suffix.lower(), Path(urlsplit(url).path).suffix.lower()
        if remote_ext in (".glb", ".fbx") and dest_ext != remote_ext:
            destination = destination.with_suffix(remote_ext)
        temporary = destination.with_name(destination.name + ".part")
        destination.parent.mkdir(parents=True, exist_ok=True)
        try:
            with requests.get(url, timeout=(10, 120), stream=True) as res:
                res.raise_for_status()
                with temporary.open("wb") as fh:
                    shutil.copyfileobj(res.raw, fh)
            temporary.replace(destination)
        except requests.RequestException:
            raise RuntimeError("Asset download failed; use the task ID to query again.") from None
        finally:
            temporary.unlink(missing_ok=True)
        print(f"Saved {destination}")


def price(model, texture, rig, animation):
    generation = (110 if texture else 100) if model in P_MODELS else (30 if texture else 20)
    return generation + (25 if rig else 0) + (10 if animation else 0)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    src = p.add_mutually_exclusive_group(required=True)
    src.add_argument("--image", type=Path)
    src.add_argument("--front", type=Path)
    for side in VIEWS[1:]:
        p.add_argument(f"--{side}", type=Path)
    p.add_argument("--model", choices=H_MODELS + P_MODELS, default=H_MODELS[0])
    p.add_argument("--untextured", action="store_true")
    p.add_argument("--rig-type", choices=RIG_TYPES)
    p.add_argument("--animation")
    p.add_argument("--out", type=Path, default=Path("tripo-output"))
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--dry-run", action="store_true", help="default; no network or writes")
    mode.add_argument("--execute", action="store_true", help="requires independent authorization")
    p.add_argument("--max-credits", type=int, help="required spending cap for --execute")
    a = p.parse_args()
    views = {v: getattr(a, v) for v in VIEWS if getattr(a, v)}
    if (a.image and views) or (a.front and len(views) < 2):
        p.error("Use --image alone, or --front plus at least one of --left/--back/--right.")
    if a.animation and not a.rig_type:
        p.error("--animation requires --rig-type.")
    if a.animation and a.rig_type == "quadruped" and a.animation != "preset:quadruped:walk":
        p.error("The only documented quadruped preset is preset:quadruped:walk.")
    total = price(a.model, not a.untextured, a.rig_type, a.animation)
    if a.execute and (a.max_credits is None or a.max_credits < total):
        p.error(f"Live plan requires --max-credits of at least {total}.")
    print(f"{'Live' if a.execute else 'Dry-run'} plan: {total} credits (USD ${total / 100:.2f}); "
          "no automatic POST retries or retakes.")
    c = Tripo(live=a.execute)
    before = c.balance("Balance before")
    if a.execute and float(before["balance"]) < total:
        raise ValueError("Insufficient available balance; no task submitted.")
    try:
        if a.image:
            generation = c.image_to_model(c.upload_image(a.image), a.model, texture=not a.untextured)
        else:
            generation = c.multiview_to_model(
                {k: c.upload_image(v) for k, v in views.items()}, a.model, texture=not a.untextured)
        c.download(c.poll(generation), a.out / "generated.glb")
        check = c.poll(c.rig_check(generation))
        if a.rig_type:
            if a.execute and (check.get("riggable") is not True or check.get("rig_type") != a.rig_type):
                raise RuntimeError("Free rig check did not confirm the requested type; no rig submitted.")
            if not a.execute:
                print(f"  Continue only if riggable=true and rig_type={a.rig_type}.")
            rig = c.auto_rig(generation, a.rig_type)
            c.download(c.poll(rig), a.out / "rigged.glb")
            if a.animation:
                animation = c.retarget(rig, a.animation)
                c.download(c.poll(animation), a.out / "retargeted.glb")
    finally:
        try:
            c.balance("Balance after")
        except (RuntimeError, ValueError, KeyError):
            print("Balance after: unavailable; query later.", file=sys.stderr)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, RuntimeError, OSError, KeyError) as exc:
        sys.exit(str(exc))
