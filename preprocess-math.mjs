import { readFileSync, writeFileSync } from 'fs';

function escapeForTemplateLiteral(s) {
  // For String.raw template literal: no need to escape backslashes (raw mode), but must escape backticks and ${
  return s.replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

function preprocessMath(source) {
  // Display math: $$...$$ across lines. Skip if preceded by backslash (escaped).
  source = source.replace(/(^|[^\\])\$\$([\s\S]+?)\$\$/g, (m, prefix, body) => {
    const escaped = escapeForTemplateLiteral(body.trim());
    return `${prefix}<Math display>{String.raw\`${escaped}\`}</Math>`;
  });
  // Inline math: $...$ on a single line.
  // Only match if BOTH dollars are not preceded by backslash and content has at least one TeX-ish char (\, ^, _) OR we accept all.
  // Strategy: split by line, process each line for $...$ pairs that aren't escaped.
  const lines = source.split('\n');
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    // Skip lines that look like they're inside a JSX expression (start with `<Math`)
    if (line.includes('<Math')) continue;
    // Find $...$ pairs on this line where neither $ is escaped
    let result = '';
    let j = 0;
    while (j < line.length) {
      // Look for unescaped $
      if (line[j] === '$' && (j === 0 || line[j-1] !== '\\')) {
        // Find matching closing $
        let k = j + 1;
        while (k < line.length) {
          if (line[k] === '$' && line[k-1] !== '\\') break;
          k++;
        }
        if (k < line.length) {
          // Found a math block from j to k
          const body = line.substring(j + 1, k);
          // Sanity check: body shouldn't be empty or all numbers (likely currency)
          if (body.length > 0 && !/^[\d.,\s+-]+$/.test(body)) {
            const escaped = escapeForTemplateLiteral(body);
            result += `<Math>{String.raw\`${escaped}\`}</Math>`;
            j = k + 1;
            continue;
          }
        }
      }
      result += line[j];
      j++;
    }
    lines[i] = result;
  }
  return lines.join('\n');
}

const file = process.argv[2];
const raw = readFileSync(file, 'utf8');
const out = preprocessMath(raw);
if (process.argv[3] === '--write') {
  writeFileSync(file, out);
  console.log(`Wrote ${file}`);
} else {
  // Just print stats
  const mathCount = (out.match(/<Math/g) || []).length;
  console.log(`${file}: ${mathCount} <Math> elements after preprocess (use --write to apply)`);
}
