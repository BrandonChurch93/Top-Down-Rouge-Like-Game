// The entry of the page: reads the mode from the address and hands the canvas to the frame interface.
// Phase 0: every mode shows the test scene. `live` plays it by itself in the real window; `capture`
// draws only when asked.
import config from 'virtual:showcase-config';
import { installFrameInterface } from '../capture/frame-interface';
import { parseAddress } from './mode';

function fault(error: unknown): void {
  const text = error instanceof Error ? error.message : String(error);
  const box = document.createElement('pre');
  box.id = 'fault';
  box.textContent = `${config.name} could not start.\n\n${text}`;
  document.body.appendChild(box);
  console.error(error);
}

try {
  const canvas = document.getElementById('stage');
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error('The page has no canvas.');
  const address = parseAddress(window.location.search, config.modes);
  document.documentElement.dataset.mode = address.mode;
  installFrameInterface(canvas, address).ready.catch(fault);
} catch (error) {
  fault(error);
  // A helper command that waits for `ready` gets the fault, not a silent hang.
  const failed = Promise.reject(error instanceof Error ? error : new Error(String(error)));
  failed.catch(() => undefined);
  (window as unknown as { showcase: { ready: Promise<void> } }).showcase = { ready: failed };
}
