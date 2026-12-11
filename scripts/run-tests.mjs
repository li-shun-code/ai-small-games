import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from 'esbuild';

const outFile = path.join(os.tmpdir(), `wendao-story-flow-${process.pid}.mjs`);

try {
  await build({
    entryPoints: [path.resolve('tests/wendao-story-flow.test.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    alias: { '@': path.resolve('src') },
    outfile: outFile,
  });

  const res = spawnSync(process.execPath, [outFile], { stdio: 'inherit' });
  process.exitCode = res.status ?? 1;
} finally {
  try {
    if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
  } catch {
    // ignore temp cleanup errors
  }
}
