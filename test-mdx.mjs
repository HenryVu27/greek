import { compile } from '@mdx-js/mdx';
import { readFileSync } from 'fs';
import matter from 'gray-matter';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const file = process.argv[2];
const raw = readFileSync(file, 'utf8');
const { content } = matter(raw);

try {
  await compile(content, {
    format: 'mdx',
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [[rehypeKatex, { strict: false, throwOnError: false }]],
  });
  console.log(`OK: ${file}`);
} catch (e) {
  console.log(`FAIL: ${file}`);
  console.log(`  msg: ${e.message}`);
  console.log(`  reason: ${e.reason}`);
  console.log(`  line: ${e.line}, col: ${e.column}`);
  if (e.line) {
    const lines = raw.split('\n');
    const start = Math.max(0, e.line - 3);
    const end = Math.min(lines.length, e.line + 3);
    console.log(`  context:`);
    for (let i = start; i < end; i++) {
      const marker = (i + 1 === e.line) ? '>>' : '  ';
      console.log(`  ${marker} ${i + 1}: ${lines[i]}`);
    }
  }
}
