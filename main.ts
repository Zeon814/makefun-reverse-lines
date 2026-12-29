import { readdirSync, readFileSync, writeFileSync } from "node:fs";

function reverseLines(buf: Buffer): Buffer {
  const len = buf.length;
  if (len === 0) {
    return Buffer.alloc(0);
  }

  const end = buf[len - 1] === 0x0a ? len - 1 : len;
  const out = Buffer.allocUnsafe(end + 1);
  let outPos = 0;
  let lineEnd = end;

  for (let i = end - 1; i >= 0; i--) {
    if (buf[i] === 0x0a) {
      const start = i + 1;
      if (lineEnd > start) {
        buf.copy(out, outPos, start, lineEnd);
        outPos += lineEnd - start;
      }
      out[outPos++] = 0x0a;
      lineEnd = i;
    }
  }

  if (lineEnd > 0) {
    buf.copy(out, outPos, 0, lineEnd);
    outPos += lineEnd;
  }
  out[outPos++] = 0x0a;

  return out;
}

const cliPath = process.argv[2];
if (cliPath !== undefined) {
  const result = reverseLines(readFileSync(cliPath));
  if (result.length > 0) {
    writeFileSync(1, result);
  }
} else {
  const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

  const files = readdirSync(inDir);
  if (files.length !== 1 || !files[0].endsWith(".in")) {
    throw new Error(`Expected single .in file in ${inDir}, got: ${files.join(", ")}`);
  }

  const name = files[0];
  const id = name.slice(0, -3);
  const buf = readFileSync(`${inDir}/${name}`);
  writeFileSync(`${outDir}/${id}.out`, reverseLines(buf));
}
