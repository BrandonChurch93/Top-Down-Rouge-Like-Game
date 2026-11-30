# Round 6 generation runner (paste into the code-execution cell; change FILES)

```js
const FILES = "r6/jobs/NAME.json";            // one or more jobs files, space separated; add --skip-existing to skip pictures already on disk
const sh = async (c) => { const r = await tools.bash({command: c}); return (typeof r === "string") ? r : (r.stdout ?? JSON.stringify(r)); };
let raw = await sh(`cd /home/user/workspace && python3 r6/tools/jobs_pack6.py ${FILES}`);
let jobs; try { jobs = JSON.parse(raw); } catch (e) { try { jobs = JSON.parse(JSON.parse(raw).stdout); } catch (e2) { text("jobs_pack said: " + String(raw).slice(0, 600)); throw e2; } }
const lines = [];
async function one(j) { const t0 = Date.now();
  for (let attempt = 1; attempt <= 2; attempt++) { try {
      const args = {prompt: j.prompt, filename: j.filename, aspect_ratio: j.aspect_ratio, background: j.background};
      if (j.images && j.images.length) args.images = j.images;
      await tools.generate_image(args);
      lines.push(JSON.stringify({pic: j.pic, take: j.take, ok: true, attempt, secs: Math.round((Date.now() - t0) / 1000)})); return;
    } catch (e) { if (attempt === 2) lines.push(JSON.stringify({pic: j.pic, take: j.take, ok: false, attempt, err: String(e && e.message || e).slice(0, 300)})); } } }
const CH = 4; for (let i = 0; i < jobs.length; i += CH) await Promise.all(jobs.slice(i, i + CH).map(one));
await sh(`cd /home/user/workspace && mkdir -p r6/log && cat >> r6/log/gen.jsonl <<'EOFX'\n${lines.join("\n")}\nEOFX`);
await sh(`cd /home/user/workspace && python3 r6/tools/clean6.py`);
text(lines.map(l => l.slice(0, 200)).join("\n"));
```

- A jobs file is a JSON list of `{pic, take, prompt_file, filename: "r6/gen/<PIC>_t<N>", aspect_ratio, images: [absolute paths], background: "transparent" | "opaque"}` (r5 CONTRACT section 2, r6 paths).
- The cell can time out after 10 minutes: keep one run to about 12 pictures, and run the cell again with `--skip-existing` if it stops early.
- The generator saves `<filename>.png`; the last line of the cell makes the clean WebP of each new picture (`r6/clean/`).
- Check that each picture exists and look at it (downsized, or several on one montage with `python3 r6/tools/montage6.py OUT.jpg COLS CELLW <paths>`) before you deliver it.
- For a strip: run moment 1 of each tile first, look at it, then run the later moments with moment 1 passed in (`images` may point at `r6/gen/<tile>_m1_t1.png`).
- A picture made by code is not run here: its script writes `r6/gen/<PIC>_t<N>.png` itself, then `python3 r6/tools/clean6.py` (R6 CONTRACT section 3).
