import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const nextBin = require.resolve('next/dist/bin/next');

const port = process.env.PORT || '3000';
const host = process.env.HOST || '0.0.0.0';

// Ignore stray positional args (e.g. "3000" or "0.0.0.0") forwarded by preview control planes
const passthroughFlags = process.argv.slice(2).filter((arg) => arg.startsWith('-'));

const child = spawn(
  process.execPath,
  [nextBin, 'dev', '-p', port, '-H', host, ...passthroughFlags],
  {
    stdio: 'inherit',
    env: process.env,
  }
);

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (!child.killed) child.kill(signal);
  });
}

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
