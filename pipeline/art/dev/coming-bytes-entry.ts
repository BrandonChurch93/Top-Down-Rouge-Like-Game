// The page of pipeline/art/dev/coming-bytes-probe.mjs: the world's door alone, with no game around it.
// The probe builds this file into the machine's memory folder and reads `coming` through it; nothing of it is in the game's build.
import { install } from '../../../src/world/index';

(window as unknown as { door: ReturnType<typeof install> }).door = install('./assets/');
