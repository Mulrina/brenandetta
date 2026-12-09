import { cpSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const staging = mkdtempSync(join(root, '.build-'));

try {
  cpSync(join(root, 'public'), staging, { recursive: true });
  cpSync(join(root, 'src'), staging, { recursive: true });
  rmSync(output, { recursive: true, force: true });
  renameSync(staging, output);
} finally {
  rmSync(staging, { recursive: true, force: true });
}
