import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** WCAG 2.x relative luminance / contrast ratio. */
function luminance(hex: string): number {
  const v = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(v.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
function tokens(selector: string): Record<string, string> {
  const block = css.slice(css.indexOf(selector)).split('}')[0] ?? '';
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1], m[2]]));
}

const themes = { light: tokens(':root {'), dark: tokens("[data-theme='dark'] {") };

describe.each(Object.entries(themes))('%s theme contrast (WCAG AA)', (_name, t) => {
  const text: [string, string, number][] = [
    ['fg', 'bg', 4.5],
    ['fg', 'surface-raised', 4.5],
    ['fg-muted', 'bg', 4.5],
    ['fg-muted', 'bg-subtle', 4.5],
    ['fg-subtle', 'bg', 4.5],
    ['fg-subtle', 'bg-subtle', 4.5],
    ['accent', 'bg', 4.5],
    ['accent', 'bg-subtle', 4.5],
    ['on-accent', 'accent', 4.5],
    ['warning', 'bg', 4.5],
    ['danger', 'bg', 4.5],
    ['focus', 'bg', 3],
  ];
  it.each(text)('%s on %s ≥ %d:1', (fg, bg, min) => {
    expect(t[fg], `token --${fg}`).toBeDefined();
    expect(t[bg], `token --${bg}`).toBeDefined();
    expect(contrast(t[fg]!, t[bg]!)).toBeGreaterThanOrEqual(min);
  });
});
