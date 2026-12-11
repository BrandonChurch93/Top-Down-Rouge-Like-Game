// `serveDist` sends what the host sends where it is handed a record of it, and what it always sent where it
// is not (row O3018; the lead's tb199 (3), Dec 11, 2026: "an option on serveDist that sends what the host
// sends, the default not moved and no other test touched, named in the tool's own help, so that a slow-line
// measure can be taken as the host serves").
//
// The host here is a little server of this test on this machine; its words about keeping a file are the
// test's own, made to differ by file, and are no host's. No outside address is asked.
import { spawn, spawnSync } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { serveDist } from '../../tools/browser.mjs';
import { DEFAULT_SAYS, HEADER, PAGE, SENDS_ENV, SENDS_FORMAT, addressOf, measureHost, readSends, sendsFromEnv, sendsOf, sendsRecord, summary } from '../../tools/lib/host-sends.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT): none rides the real loop, reads a pack or decodes a picture; they
 * ask two little servers of this machine for four small files.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
/** The site: four files, each with what the test's host says of it (null: the host sends no such header) and whether it sends a validator. */
const SITE: Record<string, { body: string; says: string | null; validator: boolean }> = {
  [PAGE]: { body: '<!doctype html><title>a page</title>', says: 'made-up-for-the-page', validator: false },
  'assets/script.js': { body: 'export const a = 1;', says: 'made-up, kept=long', validator: true },
  'assets/land/sheet.webp': { body: 'not a picture', says: 'made-up, kept=short', validator: true },
  'assets/bare.txt': { body: 'said of nothing', says: null, validator: false },
};
const PATHS = Object.keys(SITE);
const scratch: string[] = [];
let dist = '';
let host: Server;
let hostAddress = '';
const asked: string[] = [];

beforeAll(async () => {
  dist = mkdtempSync(join(tmpdir(), 'host-sends-dist-'));
  scratch.push(dist);
  for (const [path, file] of Object.entries(SITE)) { mkdirSync(dirname(join(dist, path)), { recursive: true }); writeFileSync(join(dist, path), file.body); }
  host = createServer((req, res) => {
    asked.push(`${req.method} ${req.url}`);
    const path = req.url === '/' ? PAGE : decodeURIComponent(String(req.url).slice(1));
    const file = SITE[path];
    if (file === undefined) { res.writeHead(404).end(); return; }
    res.writeHead(200, { ...(file.says === null ? {} : { [HEADER]: file.says }), ...(file.validator ? { etag: '"of-the-host"' } : {}) });
    res.end(file.body);
  });
  await new Promise<void>((ok) => host.listen(0, '127.0.0.1', ok));
  const where = host.address();
  hostAddress = `http://127.0.0.1:${typeof where === 'object' && where !== null ? where.port : 0}/`;
});
afterAll(async () => {
  await new Promise((ok) => host.close(ok));
  for (const dir of scratch) rmSync(dir, { recursive: true, force: true });
});
beforeEach(() => { delete process.env[SENDS_ENV]; asked.length = 0; });

const RECORD = () => ({ format: SENDS_FORMAT, measured: { of: 'a host', at: null }, files: Object.fromEntries(PATHS.map((p) => [p, { says: SITE[p].says, validator: SITE[p].validator }])), unread: [] });
/** What a server of this machine answers for a file: its status, its header of keeping, its validator, its body. */
const answerOf = async (base: string, path: string, headers: Record<string, string> = {}) => {
  const r = await fetch(addressOf(base, path), { headers, cache: 'no-store' });
  return { status: r.status, says: r.headers.get(HEADER), etag: r.headers.get('etag'), body: await r.text() };
};

describe('serveDist with no record', () => {
  it('sends what it always sent: no-store with every file, and no validator', async () => {
    const site = await serveDist(dist);
    try {
      for (const path of PATHS) expect(await answerOf(site.url, path)).toEqual({ status: 200, says: 'no-store', etag: null, body: SITE[path].body });
      expect(DEFAULT_SAYS).toBe('no-store');
    } finally { await site.close(); }
  });
  it('answers a file again whole though the asker names what it holds', async () => {
    const site = await serveDist(dist);
    try {
      expect((await answerOf(site.url, 'assets/script.js', { 'if-none-match': '*' })).status).toBe(200);
    } finally { await site.close(); }
  });
});

describe('serveDist with a record of what the host sends', () => {
  it('sends with each file what the record holds for it, word for word, and no header where the host sent none', async () => {
    const site = await serveDist(dist, { sends: RECORD() });
    try {
      for (const path of PATHS) {
        const answer = await answerOf(site.url, path);
        expect(answer.status).toBe(200);
        expect(answer.says).toBe(SITE[path].says);
        expect(answer.etag !== null).toBe(SITE[path].validator);
        expect(answer.body).toBe(SITE[path].body);
      }
      expect(site.unheld()).toEqual([]);
    } finally { await site.close(); }
  });
  it('answers 304 with no body where the asker holds the file and the host sent a validator', async () => {
    const site = await serveDist(dist, { sends: RECORD() });
    try {
      const first = await answerOf(site.url, 'assets/script.js');
      const again = await answerOf(site.url, 'assets/script.js', { 'if-none-match': first.etag! });
      expect(again).toEqual({ status: 304, says: SITE['assets/script.js'].says, etag: first.etag, body: '' });
      expect((await answerOf(site.url, 'assets/script.js', { 'if-none-match': '"another"' })).status).toBe(200);
    } finally { await site.close(); }
  });
  it('sends the default with a file the record does not hold, and names it', async () => {
    const record = RECORD();
    delete (record.files as Record<string, unknown>)['assets/script.js'];
    const site = await serveDist(dist, { sends: record });
    try {
      expect((await answerOf(site.url, 'assets/script.js')).says).toBe(DEFAULT_SAYS);
      expect((await answerOf(site.url, PAGE)).says).toBe(SITE[PAGE].says);
      expect(site.unheld()).toEqual(['assets/script.js']);
    } finally { await site.close(); }
  });
  it('takes the record the environment names where no option is given, and the option before the environment', async () => {
    const file = join(dist, '..', `${dist.split('/').at(-1)}-sends.json`);
    scratch.push(file);
    writeFileSync(file, JSON.stringify(RECORD()));
    process.env[SENDS_ENV] = file;
    const byEnv = await serveDist(dist);
    try { expect((await answerOf(byEnv.url, 'assets/land/sheet.webp')).says).toBe(SITE['assets/land/sheet.webp'].says); } finally { await byEnv.close(); }
    const byOption = await serveDist(dist, { sends: null });
    try { expect((await answerOf(byOption.url, 'assets/land/sheet.webp')).says).toBe(DEFAULT_SAYS); } finally { await byOption.close(); }
  });
  it('refuses a record the environment names that is not there', async () => {
    process.env[SENDS_ENV] = join(dist, 'no-such-record.json');
    await expect(serveDist(dist)).rejects.toThrow(/is not there/);
  });
});

describe('the measure of a host', () => {
  it('asks for every file by a HEAD, the page at the host\'s own address, and records what the host said', async () => {
    const record = await measureHost(hostAddress, PATHS, { at: 'now' });
    expect(record.files).toEqual(RECORD().files);
    expect(record.unread).toEqual([]);
    expect(record.measured).toEqual({ at: 'now' });
    expect([...asked].sort()).toEqual(['HEAD /', 'HEAD /assets/bare.txt', 'HEAD /assets/land/sheet.webp', 'HEAD /assets/script.js']);
  });
  it('names a file the host does not have as not read, and gives it no row', async () => {
    const record = await measureHost(hostAddress, [...PATHS, 'assets/gone.js']);
    expect(Object.keys(record.files).sort()).toEqual([...PATHS].sort());
    expect(record.unread).toEqual(['assets/gone.js: the host answered 404']);
  });
  it('names a host that does not answer, file by file', async () => {
    const record = await measureHost('http://127.0.0.1:1/', [PAGE], { ask: () => Promise.reject(new Error('no answer')) });
    expect(record.files).toEqual({});
    expect(record.unread).toEqual([`${PAGE}: no answer`]);
  });
  // The lead's tb200 (12:51 AM MT, Dec 11, 2026): the host's address "is never written into a mail or the repo",
  // and the record is a file handed on. So the record names no host: not in `measured`, not in a reason.
  it('writes the host\'s address nowhere in the record, not in a reason either', async () => {
    const held = await measureHost(hostAddress, [...PATHS, 'assets/gone.js'], { at: 'now' });
    expect(JSON.stringify(held)).not.toContain(new URL(hostAddress).host);
    const said = (where: string) => Promise.reject(new Error(`could not reach ${where} (${new URL(where).host}, ${new URL(where).hostname})`));
    const record = await measureHost('http://127.0.0.1:1/', [PAGE, 'assets/script.js'], { ask: said as unknown as typeof fetch });
    expect(record.unread).toEqual(['assets/script.js: could not reach the host (the host, the host)', `${PAGE}: could not reach the host (the host, the host)`]);
    expect(JSON.stringify(record)).not.toContain('127.0.0.1');
  });
  it('is sent again by serveDist: measured there, the record is the same', async () => {
    const ofHost = await measureHost(hostAddress, PATHS);
    const site = await serveDist(dist, { sends: ofHost });
    try {
      expect((await measureHost(site.url, PATHS)).files).toEqual(ofHost.files);
    } finally { await site.close(); }
  });
});

describe('a record', () => {
  it('is held to its shape, each fault by its name', () => {
    expect(sendsRecord(RECORD()).files).toEqual(RECORD().files);
    expect(() => sendsRecord(null)).toThrow(/no record/);
    expect(() => sendsRecord({ ...RECORD(), format: 'old' })).toThrow(/format/);
    expect(() => sendsRecord({ format: SENDS_FORMAT })).toThrow(/names no files/);
    expect(() => sendsRecord({ format: SENDS_FORMAT, files: { [PAGE]: { says: 3 } } })).toThrow(new RegExp(PAGE));
  });
  it('gives a file its row, and none for a file it does not hold', () => {
    expect(sendsOf(RECORD(), 'assets/script.js')).toEqual({ says: SITE['assets/script.js'].says, validator: true });
    expect(sendsOf(RECORD(), 'assets/other.js')).toBeNull();
    expect(sendsOf(null, PAGE)).toBeNull();
  });
  it('is read from a file and from the environment, and is none where the environment names none', () => {
    const file = join(dist, '..', `${dist.split('/').at(-1)}-read.json`);
    scratch.push(file);
    writeFileSync(file, JSON.stringify(RECORD()));
    expect(readSends(file).files).toEqual(RECORD().files);
    expect(sendsFromEnv({})).toBeNull();
    expect(sendsFromEnv({ [SENDS_ENV]: file })?.file).toBe(file);
    expect(() => readSends(join(dist, 'none.json'))).toThrow(/is not there/);
  });
  it('is said in lines by ending, with what was not read', () => {
    const lines = summary({ ...RECORD(), unread: ['assets/gone.js: the host answered 404'] });
    expect(lines).toEqual([
      '.html: made-up-for-the-page (no validator): 1 file',
      '.js: made-up, kept=long (with a validator): 1 file',
      `.txt: no ${HEADER} (no validator): 1 file`,
      '.webp: made-up, kept=short (with a validator): 1 file',
      'not read: 1 (assets/gone.js: the host answered 404)',
    ]);
  });
});

describe('node tools/host-sends.mjs', () => {
  /** The command as a process of its own, waited for without stopping this test's host, which it asks. */
  const run = (words: string[]) => new Promise<{ status: number | null; stdout: string; stderr: string }>((ok) => {
    const child = spawn(process.execPath, words, { cwd: ROOT });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += String(d); });
    child.stderr.on('data', (d) => { stderr += String(d); });
    child.on('close', (status) => ok({ status, stdout, stderr }));
  });
  it('measures a host over the files of a built site, writes the record, and says how it is used', async () => {
    const out = join(dist, '..', `${dist.split('/').at(-1)}-made.json`);
    scratch.push(out);
    const child = await run(['tools/host-sends.mjs', hostAddress, `--dist=${dist}`, `--out=${out}`]);
    expect(child.stderr).toBe('');
    expect(child.status).toBe(0);
    expect(readSends(out).files).toEqual(RECORD().files);
    expect(readSends(out).measured).toEqual({ at: expect.any(String) });
    expect(readFileSync(out, 'utf8')).not.toContain(new URL(hostAddress).host);
    expect(child.stdout).not.toContain(new URL(hostAddress).host);
    expect(child.stdout).toContain(`${SENDS_ENV}=${out}`);
    expect(child.stdout.trim().split('\n').at(-1)).toBe(`host-sends: WRITTEN: ${PATHS.length} files read, 0 not read`);
  });
  it('refuses with its help where no address is given, and writes nothing', () => {
    const out = join(dist, '..', `${dist.split('/').at(-1)}-refused.json`);
    const child = spawnSync(process.execPath, ['tools/host-sends.mjs', `--dist=${dist}`, `--out=${out}`], { cwd: ROOT, encoding: 'utf8' });
    expect(child.status).toBe(2);
    expect(existsSync(out)).toBe(false);
    expect(child.stdout).toContain('node tools/host-sends.mjs <address>');
    expect(child.stdout).toContain(SENDS_ENV);
  });
  it('refuses a word that is no address without saying the word again', () => {
    const out = join(dist, '..', `${dist.split('/').at(-1)}-no-address.json`);
    const child = spawnSync(process.execPath, ['tools/host-sends.mjs', 'a-host-typed-without-its-scheme', `--dist=${dist}`, `--out=${out}`], { cwd: ROOT, encoding: 'utf8' });
    expect(child.status).toBe(2);
    expect(existsSync(out)).toBe(false);
    expect(child.stdout + child.stderr).not.toContain('a-host-typed-without-its-scheme');
  });
  it('is named in the help of serveDist\'s own file, with what is not carried', () => {
    const text = readFileSync(join(ROOT, 'tools/browser.mjs'), 'utf8');
    expect(text).toContain(SENDS_ENV);
    expect(text).toContain('tools/host-sends.mjs');
    expect(text).toContain('NOT CARRIED: the host\'s packing');
  });
});
