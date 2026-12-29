// A Title or Ride can be ready except for a single silent image. Replace that
// request once, below the shared blob cache so every caller gets the same bytes.
const QUIET_MS = 12_000;

export async function fetchPicture(address: string, parent?: AbortSignal, progress?: () => void): Promise<Blob> {
  const stalled = new Error('Picture download stalled: ' + address);
  const attempt = async (url: string): Promise<Blob> => {
    parent?.throwIfAborted();
    const controller = new AbortController();
    const { signal } = controller;
    const cancel = () => controller.abort(parent?.reason);
    // Settle even if the transport ignores abort. A late response must not
    // start a decode, count as progress, or replace the successful retry.
    const interrupted = new Promise<never>((_, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => controller.abort(stalled), QUIET_MS);
    };
    const download = async () => {
      const got = await fetch(url, { signal });
      signal.throwIfAborted();
      if (!got.ok) throw new Error(`${got.status} ${address}`);
      if (!got.body?.pipeThrough || typeof TransformStream !== 'function') {
        // Without a byte meter leave a slow body to the kit's outer deadline.
        clearTimeout(timer);
        return got.blob();
      }
      arm();
      const body = got.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, output) {
          signal.throwIfAborted();
          if (chunk.byteLength) { arm(); progress?.(); }
          output.enqueue(chunk);
        },
      }), { signal });
      return new Response(body, { headers: got.headers }).blob();
    };
    parent?.addEventListener('abort', cancel, { once: true });
    arm();
    try {
      return await Promise.race([interrupted, download()]);
    } finally {
      clearTimeout(timer);
      parent?.removeEventListener('abort', cancel);
    }
  };
  try {
    return await attempt(address);
  } catch (error) {
    if (error !== stalled || !/\.(?:webp|png)$/.test(address)) throw error;
    return attempt(address + '?retry=1');
  }
}
