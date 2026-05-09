// Build a search index over all MDX modules.
//
// Strategy: chunk each module by H2/H3, strip MDX/Markdown noise, and emit
// records of { id, slug, title, heading, content }. The runtime client builds
// a flexsearch document index from these records.

import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content', 'modules');
const OUT_PATH = path.join(ROOT, 'public', 'search-index.json');

function stripMdx(source) {
  return source
    // remove fenced code blocks
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    // remove inline JSX components (e.g. <GexProfileChart />)
    .replace(/<\/?[A-Z][\w]*[^>]*?\/?>/g, ' ')
    .replace(/<\/?[A-Z][\w]*>/g, ' ')
    // collapse markdown links to text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // strip math delimiters but keep content
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$([^$\n]+)\$/g, '$1')
    // strip markdown emphasis / inline code markers
    .replace(/[*_`]/g, '')
    // headings → text
    .replace(/^#{1,6}\s+/gm, '')
    // collapse whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function chunkByHeadings(content, slug, title) {
  const records = [];
  const lines = content.split('\n');
  let currentHeading = title;
  let currentSlug = '';
  let buffer = [];
  let id = 0;

  const flush = () => {
    const text = stripMdx(buffer.join('\n'));
    if (text.length > 0) {
      records.push({
        id: `${slug}#${id++}`,
        slug,
        title,
        heading: currentHeading,
        anchor: currentSlug,
        content: text.slice(0, 1200),
      });
    }
    buffer = [];
  };

  let inFence = false;
  for (const line of lines) {
    if (line.match(/^```/)) {
      inFence = !inFence;
      buffer.push(line);
      continue;
    }
    if (!inFence) {
      const h = line.match(/^(#{2,4})\s+(.+?)\s*$/);
      if (h) {
        flush();
        currentHeading = h[2].replace(/`([^`]+)`/g, '$1');
        currentSlug = slugifyHeading(currentHeading);
        continue;
      }
    }
    buffer.push(line);
  }
  flush();
  return records;
}

function main() {
  if (!fs.existsSync(CONTENT_DIR)) {
    console.warn(`[search-index] no content dir at ${CONTENT_DIR}, writing empty index`);
    fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
    fs.writeFileSync(OUT_PATH, JSON.stringify([]));
    return;
  }
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.mdx'));
  const all = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, file), 'utf-8');
    const { data, content } = matter(raw);
    if (!data.slug || !data.title) continue;
    const records = chunkByHeadings(content, data.slug, data.title);
    all.push(...records);
  }
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(all));
  console.log(`[search-index] wrote ${all.length} records to ${OUT_PATH}`);
}

main();
