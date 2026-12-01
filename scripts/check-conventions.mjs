// Fails if a component, layout or page breaks the starter's styling rules:
//   - no style="…" attributes (inline styles)
//   - no literal colours (#hex, rgb(), hsl()) or font names outside src/styles/tokens.css
// Run with `npm run check:conventions`; also part of `npm run check`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOTS = ['src/components', 'src/layouts', 'src/pages', 'src/styles'];
const ALLOWED = new Set(['src/styles/tokens.css', 'src/styles/fonts.css']);
const RULES = [
  { re: /\sstyle\s*=\s*["'{]/, why: 'inline style attribute; use a class and a component style' },
  { re: /#[0-9a-fA-F]{3,8}\b/, why: 'literal colour; use a --color-… token', css: true },
  { re: /\b(?:rgba?|hsla?)\(/, why: 'literal colour; use a --color-… token', css: true },
  { re: /font-family\s*:(?!\s*var\()/, why: 'literal font; use var(--font-heading) or var(--font-body)', css: true },
];

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(astro|css|tsx?|jsx?|mdx)$/.test(name)) files.push(p);
  }
};
ROOTS.forEach(walk);

let problems = 0;
for (const file of files) {
  const rel = relative('.', file);
  if (ALLOWED.has(rel)) continue;
  const text = readFileSync(file, 'utf8');
  // In .astro files, colour and font rules apply only inside <style> blocks.
  const styleRanges = file.endsWith('.astro')
    ? [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => [m.index, m.index + m[0].length])
    : [[0, text.length]];
  const inStyle = (i) => styleRanges.some(([a, b]) => i >= a && i < b);
  let offset = 0;
  text.split('\n').forEach((line, n) => {
    const at = offset;
    offset += line.length + 1;
    if (/^\s*(\/\/|\/?\*)/.test(line)) return; // comments
    for (const rule of RULES) {
      if (!rule.re.test(line) || (rule.css && !inStyle(at))) continue;
      console.log(`${rel}:${n + 1}: ${rule.why}\n    ${line.trim()}`);
      problems++;
    }
  });
}
if (problems) {
  console.log(`\n${problems} convention problem(s). See AGENTS.md.`);
  process.exit(1);
}
console.log(`Conventions OK (${files.length} files checked).`);
