import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export type ModuleFrontmatter = {
  slug: string;
  title: string;
  description: string;
  order: number;
  group?: string;
  reading_minutes?: number;
};

export type ModuleRecord = ModuleFrontmatter & {
  content: string;
};

const CONTENT_DIR = path.join(process.cwd(), 'content', 'modules');

let cache: ModuleRecord[] | null = null;

export function getAllModules(): ModuleRecord[] {
  if (cache) return cache;
  if (!fs.existsSync(CONTENT_DIR)) {
    cache = [];
    return cache;
  }
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.mdx'));
  const modules = files.map((file) => {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, file), 'utf-8');
    const { data, content } = matter(raw);
    const fm = data as Partial<ModuleFrontmatter>;
    if (!fm.slug || !fm.title) {
      throw new Error(`Module ${file} is missing required frontmatter (slug, title).`);
    }
    return {
      slug: fm.slug,
      title: fm.title,
      description: fm.description ?? '',
      order: fm.order ?? 999,
      group: fm.group,
      reading_minutes: fm.reading_minutes,
      content,
    } satisfies ModuleRecord;
  });
  modules.sort((a, b) => a.order - b.order);
  cache = modules;
  return modules;
}

export function getModule(slug: string): ModuleRecord | undefined {
  return getAllModules().find((m) => m.slug === slug);
}

export type NavGroup = {
  title: string;
  items: ModuleFrontmatter[];
};

export function getNavGroups(): NavGroup[] {
  const all = getAllModules();
  const groups = new Map<string, NavGroup>();
  for (const m of all) {
    const groupTitle = m.group ?? 'Modules';
    if (!groups.has(groupTitle)) {
      groups.set(groupTitle, { title: groupTitle, items: [] });
    }
    groups.get(groupTitle)!.items.push({
      slug: m.slug,
      title: m.title,
      description: m.description,
      order: m.order,
      group: m.group,
      reading_minutes: m.reading_minutes,
    });
  }
  return Array.from(groups.values());
}

export function getAdjacent(slug: string): {
  prev?: ModuleFrontmatter;
  next?: ModuleFrontmatter;
} {
  const all = getAllModules();
  const idx = all.findIndex((m) => m.slug === slug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? all[idx - 1] : undefined,
    next: idx < all.length - 1 ? all[idx + 1] : undefined,
  };
}

export type TocEntry = {
  depth: number;
  text: string;
  slug: string;
};

const HEADING_RE = /^(#{2,4})\s+(.+?)\s*$/gm;

export function extractToc(content: string): TocEntry[] {
  const out: TocEntry[] = [];
  // strip code fences first so `## ` inside a fence doesn't pollute the TOC
  const stripped = content.replace(/```[\s\S]*?```/g, '');
  for (const m of stripped.matchAll(HEADING_RE)) {
    const depth = m[1].length;
    const text = m[2].replace(/`([^`]+)`/g, '$1').trim();
    const slug = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-');
    out.push({ depth, text, slug });
  }
  return out;
}
