import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from 'esbuild';

const testEntries = [
  'tests/wendao-story-flow.test.ts',
  'tests/xiangqin-story-flow.test.ts',
];

for (const entry of testEntries) {
  const baseName = path.basename(entry, '.ts');
  const outFile = path.join(os.tmpdir(), `${baseName}-${process.pid}.mjs`);
  try {
    await build({
      entryPoints: [path.resolve(entry)],
      bundle: true,
      platform: 'node',
      format: 'esm',
      alias: { '@': path.resolve('src') },
      outfile: outFile,
    });

    const res = spawnSync(process.execPath, [outFile], { stdio: 'inherit' });
    if (res.status !== 0) {
      process.exitCode = res.status ?? 1;
      break;
    }
  } finally {
    try {
      if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
    } catch {
      // ignore temp cleanup errors
    }
  }
}
