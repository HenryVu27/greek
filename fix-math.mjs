import { readFileSync, writeFileSync } from 'fs';

const file = process.argv[2];
let raw = readFileSync(file, 'utf8');

// Inside <Math>...{`...`}</Math> blocks, halve every \\ to \
function fixBody(body) {
  return body.replace(/\\\\/g, '\\');
}

raw = raw.replace(/(<Math(?:\s+display)?>\{String\.raw`)([\s\S]*?)(`\}<\/Math>)/g,
  (_, open, body, close) => `${open}${fixBody(body)}${close}`);

writeFileSync(file, raw);
console.log(`Fixed ${file}`);
