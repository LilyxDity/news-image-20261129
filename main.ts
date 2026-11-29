// news-image-20261129 — make.fun entry
// "Sunday 29 November 2026 — The World in One Front Page"
//
// The front page (entry.png) was drawn by the entry's own compose script
// (Python + PIL, all icons drawn from primitives) and is shipped in this
// repository. This program only copies it to the output directory, so both
// runs produce byte-identical output. Standard library only, no network.
import { copyFileSync, mkdirSync, existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });

const src = join(repoDir, "entry.png");
const dst = join(outDir, "entry.png");

if (!existsSync(src)) {
  throw new Error(`entry.png not found next to main.ts: ${src}`);
}

copyFileSync(src, dst);

// Guard the gate before finishing: the output must be a real PNG and
// at most 1 MiB, so a bad shipped file fails loudly instead of silently
// entering as an invalid entry.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const bytes = readFileSync(dst);
if (!bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error("entry.png is not a PNG (bad magic bytes)");
}
const size = statSync(dst).size;
if (size > 1048576) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB limit`);
}
console.log(`wrote ${dst} (${size} bytes)`);
