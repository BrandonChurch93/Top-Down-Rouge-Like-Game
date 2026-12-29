import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPicture } from '../../src/ui/fetch-picture';

const title = 'assets/ui/kit/art.title.computer.webp';
const noReply = () => new Promise<Response>(() => {});

describe('a silent picture on the way to play', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

  it('replaces a silent Title once and ignores a late answer from the first URL', async () => {
    let late!: (answer: Response) => void;
    const get = vi.fn<typeof fetch>()
      .mockImplementationOnce(() => new Promise(resolve => { late = resolve; }))
      .mockResolvedValueOnce(new Response('new'));
    vi.stubGlobal('fetch', get);
    const progress = vi.fn();
    const waiting = fetchPicture(title, new AbortController().signal, progress);
    await vi.advanceTimersByTimeAsync(11_999);
    expect(get).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(get.mock.calls.map(([url]) => url)).toEqual([title, title + '?retry=1']);
    expect(get.mock.calls[0]![1]!.signal!.aborted).toBe(true);
    expect(get.mock.calls[1]![1]!.signal!.aborted).toBe(false);
    expect(await (await waiting).text()).toBe('new');
    late(new Response('stale'));
    await vi.advanceTimersByTimeAsync(25_000);
    expect(progress).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps a slow transfer while real bytes arrive', async () => {
    let stream!: ReadableStreamDefaultController<Uint8Array>;
    const body = new ReadableStream<Uint8Array>({ start(c) { stream = c; } });
    const get = vi.fn<typeof fetch>().mockResolvedValue(new Response(body, { headers: { 'Content-Type': 'image/webp' } }));
    vi.stubGlobal('fetch', get);
    const waiting = fetchPicture(title);
    for (const byte of [65, 66, 67]) {
      await vi.advanceTimersByTimeAsync(10_000);
      stream.enqueue(Uint8Array.of(byte));
    }
    stream.close();
    const result = await waiting;
    expect(await result.text()).toBe('ABC');
    expect(result.type).toBe('image/webp');
    expect(get).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('releases a partial PNG and a silent replacement without a third request', async () => {
    const cancel = vi.fn();
    const stream = new ReadableStream<Uint8Array>({
      start(c) { c.enqueue(Uint8Array.of(1)); }, cancel,
    });
    const get = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(stream)).mockImplementation(noReply);
    vi.stubGlobal('fetch', get);
    const failed = expect(fetchPicture('assets/ui/kit/sheet.png')).rejects.toThrow('stalled');
    await vi.advanceTimersByTimeAsync(30_000);
    await failed;
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledTimes(2);
    expect(get.mock.calls[1]![1]!.signal!.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('never retries a cancellation or a definite HTTP failure', async () => {
    const get = vi.fn<typeof fetch>().mockImplementationOnce(noReply).mockResolvedValueOnce(new Response(null, { status: 404 }));
    vi.stubGlobal('fetch', get);
    const parent = new AbortController();
    const waiting = fetchPicture(title, parent.signal);
    parent.abort();
    await expect(waiting).rejects.toBe(parent.signal.reason);
    await expect(fetchPicture(title)).rejects.toThrow('404');
    await vi.advanceTimersByTimeAsync(30_000);
    expect(get.mock.calls.map(([url]) => url)).toEqual([title, title]);
    expect(vi.getTimerCount()).toBe(0);
  });
});
