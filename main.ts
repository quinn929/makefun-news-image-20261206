import { closeSync, copyFileSync, openSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;
const OUTPUT_NAME = 'entry.png';
const source = new URL('./entry.png', import.meta.url);
const output = join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', OUTPUT_NAME);
const bytes = statSync(source).size;

if (bytes > MAX_BYTES) {
  throw new Error(`entry.png is ${bytes} bytes; the limit is ${MAX_BYTES}`);
}

const fd = openSync(source, 'r');
const header = Buffer.alloc(24);
try {
  readSync(fd, header, 0, header.length, 0);
} finally {
  closeSync(fd);
}

const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!header.subarray(0, 8).equals(signature)) {
  throw new Error('entry.png is not a PNG');
}

const width = header.readUInt32BE(16);
const height = header.readUInt32BE(20);
if (width < 1 || height < 1 || width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`entry.png is ${width}x${height}; the limit is ${MAX_SIDE}x${MAX_SIDE}`);
}

copyFileSync(source, output);
console.log(`copied ${width}x${height}, ${bytes} bytes to ${output}`);
