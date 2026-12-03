// npm run check-config: validates config/showcase.json and says what it could not check.
//   --require-approved   also fails when the approved pictures could not be checked (a sparse clone)
import { args } from './lib.mjs';
import { loadConfig, printResult, requireApproved } from './config-env.mjs';

const a = args();
try {
  const { result } = loadConfig();
  console.log('config: config/showcase.json is valid');
  printResult(result);
  const fault = a['require-approved'] ? requireApproved(result) : null;
  if (fault) {
    console.error(fault);
    process.exit(1);
  }
} catch (e) {
  console.error(String(e.message ?? e));
  process.exit(1);
}
