// The dev page's own line: the painters of the marks are registered before the game's page draws.
// Until `install()` of src/world/index.ts is called by the app (kit/REQUESTS.md R8), the proof of this part
// serves the game's page from the source with this module put before the app's (still.mjs).
import { installMarks } from '../index';

installMarks();
