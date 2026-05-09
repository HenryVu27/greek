# Greek

A documentation-style study guide on **market microstructure and options dealer flows** for swing traders moving into options. Built with Next.js 14 App Router, MDX, KaTeX, and Tailwind.

The site lives under `app/` and `content/`. All teaching content is in MDX so you can edit modules without touching the chrome.

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # also rebuilds search index
pnpm start
```

If you don't have pnpm installed, `npm install -g pnpm` or substitute `npm` / `yarn` — the lockfile is generated either way.

## Project layout

```
greek/
├── app/
│   ├── layout.tsx                  # root layout, fonts, theme provider, command menu
│   ├── globals.css                 # global styles, KaTeX import, prose tweaks
│   ├── page.tsx                    # homepage
│   ├── styles/
│   │   └── tokens.css              # design tokens — edit here to reskin
│   └── docs/
│       ├── layout.tsx              # three-column docs shell
│       └── [slug]/page.tsx         # MDX rendering pipeline
├── components/
│   ├── layout/                     # header, sidebars, pagination, reading progress
│   ├── mdx/                        # callouts, code block, sidenote, sources, verdict table
│   ├── charts/                     # parameterized illustrative charts
│   ├── search/                     # cmd-K command menu
│   └── theme-provider.tsx
├── content/
│   └── modules/                    # one .mdx per module
├── lib/
│   ├── modules.ts                  # MDX loader + frontmatter + TOC extractor
│   └── utils.ts
├── scripts/
│   └── build-search-index.mjs      # crawls MDX, emits public/search-index.json
├── tailwind.config.ts
├── next.config.mjs
├── postcss.config.mjs
└── tsconfig.json
```

## Authoring conventions

### Adding a new module

Create `content/modules/<order>-<slug>.mdx` (e.g. `08-foo.mdx`):

```mdx
---
slug: foo                   # URL: /docs/foo
title: Module title
description: One-liner that appears in the page header and search.
order: 8                    # ordering in nav and prev/next pagination
group: Synthesis            # nav group heading; reuse existing groups for cohesion
reading_minutes: 14         # shown in module header
---

Body in MDX. Headings auto-anchor; prose styles applied via `@tailwindcss/typography`.
```

Save the file, restart `pnpm dev`, and the module appears in the left sidebar and the home page. Do not need to register it anywhere else.

### Callouts

Five flavors: `info`, `warning`, `verdict`, `exercise`, `note`. Each is visually distinct.

```mdx
<Callout variant="warning" title="Optional override title">
Body content. Supports markdown / MDX inside.
</Callout>
```

If you omit `title` the variant default ("Caution", "Verdict", "Note", "Exercise", "Note") is used.

### Verdict tables

The signature component of the guide. Each row is one signal evaluated for edge.

```mdx
<VerdictTable
  caption="Optional caption shown beneath the table."
  rows={[
    { signal: "Some signal", horizon: "1-5 days", edge: "real",      notes: "Why it works." },
    { signal: "Another",     horizon: "weeks",    edge: "thin",      notes: "Compressed but persistent." },
    { signal: "Third",       horizon: "any",      edge: "execution", notes: "Useful for fills, not direction." },
    { signal: "Fourth",      horizon: "any",      edge: "gone",      notes: "Arbed away." },
  ]}
/>
```

Edge values: `"real" | "thin" | "execution" | "gone"`. Each renders as a colored pill.

### Sources

End-of-module bibliography:

```mdx
<Sources items={[
  { authors: "Author A & Author B", year: "2014",
    title: "Title of paper", venue: "Journal X 12(3)",
    url: "https://...",
    note: "Why this is worth reading." },
]} />
```

`url` and `venue` and `note` are optional. Sources are styled consistently across modules.

### Math

Inline: `$d_1 = \dots$`. Display: `$$d_1 = \dots$$`. Rendered via remark-math + rehype-katex at build time. KaTeX CSS is loaded once globally.

### Code blocks

Standard fenced blocks. Syntax highlighting via `rehype-pretty-code` (Shiki). Light mode uses `github-light`; dark uses `github-dark-dimmed`. Copy button auto-attached.

```python
def gex(spot, strike, dte, sigma, oi):
    ...
```

### Sidenotes

Inline numbered notes that expand on click:

```mdx
The main claim<Sidenote>This is the caveat or citation that would otherwise interrupt the flow.</Sidenote> continues here.
```

The number auto-increments per page.

### Charts

The four illustrative charts (`<GexProfileChart />`, `<GammaChart />`, `<VolTermStructureChart />`, `<SkewChart />`) are imported by default in MDX. Drop them anywhere in the body; they render with sliders and update live.

These are **parametric / illustrative** — they run on Black-Scholes math against parameterized inputs, not on real-time market data. To wire real data, replace `useMemo` data sources with API calls in the chart components.

### Anchor links

Every `h2`/`h3`/`h4` automatically gets an id (via `rehype-slug`) and a `#` anchor link visible on hover.

## Customizing the design

All colors are CSS custom properties in `app/styles/tokens.css`, expressed in OKLCH. Edit a token there and every component re-skins. Tailwind reads them via the `oklch(var(--x))` pattern in `tailwind.config.ts`.

Token groups:

- **Surface**: `--background`, `--foreground`, `--subtle`, `--muted`, `--muted-foreground`
- **Primary / accent**: `--primary`, `--accent`
- **Feedback**: `--info`, `--warning`, `--verdict`, `--exercise`
- **Directional**: `--positive`, `--negative` (used by GEX bar colors)
- **Borders**: `--border`, `--ring`

Both light and dark mode tokens are defined; switching uses `next-themes` via the toggle in the header.

To change fonts, update the imports in `app/layout.tsx`. The default is **Geist Sans / Geist Mono** loaded via the `geist` package.

## Search

Build-time index lives at `public/search-index.json`. The build pipeline runs `scripts/build-search-index.mjs` before `next build`. The script chunks each MDX by H2/H3 heading and strips noise (code fences, MDX components, math delimiters, markdown link text), producing records of `{id, slug, title, heading, anchor, content}`.

The client (`components/search/command-menu.tsx`) lazy-loads the index on first ⌘K press, builds a `flexsearch` document index, and queries against `title + heading + content`.

To rebuild without doing a full Next build:

```bash
pnpm build-index
```

## Deployment

### Vercel (recommended)

1. Push to a Git remote.
2. Import the project on Vercel — it auto-detects Next.js.
3. No environment variables needed. Build command (`pnpm build`) and output will work out of the box.

The site is fully static after build (`generateStaticParams` exhausts all module routes; the search index is a static file).

### Self-hosted Node

```bash
pnpm build
pnpm start  # binds to 0.0.0.0:3000 by default
```

Or behind a reverse proxy (nginx, Caddy, fly.io). Export to fully-static HTML works with `output: 'export'` in `next.config.mjs` if the runtime route handlers ever become an issue (current code is static-friendly).

## Things this site deliberately doesn't have

- **Live market data**. The charts are parameterized for teaching the *shape* of effects (gamma profile, vol term structure, skew). Wiring real-time OPRA-licensed data is a separate project with real licensing costs.
- **Algolia DocSearch**. ~7 docs is well within local-index territory; flexsearch is enough.
- **Auth, user accounts, comments, blog, changelog**. Single-author study guide; out of scope.
- **i18n**. English only.

## License

The code is MIT-licensed. The written content (MDX modules) is © the author and reused with attribution.

## Contributing

Add modules by creating new MDX files in `content/modules/`. Edits to existing modules should preserve the verdict-table convention and the source-citation format — that is the ethic of the guide.

If you find a verdict that has aged badly (a "real" signal now compressed, or a "gone" signal that has come back), open an issue with data and the reasoning. The verdicts are calibrated to 2024-2025 microstructure and need re-checking periodically.
