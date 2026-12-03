// npm run check-config: validates config/showcase.json and says what it could not check.
//   --require-approved   also fails when the approved pictures could not be checked (a sparse clone)
import { args } from './lib.mjs';
import { loadConfig, printResult } from './config-env.mjs';

const a = args();
try {
  const { result } = loadConfig();
  console.log('config: config/showcase.json is valid');
  printResult(result);
  if (a['require-approved'] && result.notChecked.some((n) => n.startsWith('the approved pictures'))) {
    console.error('config: FAIL. --require-approved was given and the approved pictures were not checked.');
    process.exit(1);
  }
} catch (e) {
  console.error(String(e.message ?? e));
  process.exit(1);
}
