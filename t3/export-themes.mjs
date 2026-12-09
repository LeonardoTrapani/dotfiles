// Convert the themes imported in the T3 Code desktop app into theme files
// T3 Code loads from ~/.t3/userdata/themes.
//
// Usage: node export-themes.mjs <localStorage leveldb copy> <output dir>
// CLASSIC_LEVEL_DIR must point at a directory with classic-level installed.
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [dbPath, outDir] = process.argv.slice(2);
if (!dbPath || !outDir || !process.env.CLASSIC_LEVEL_DIR) {
  console.error('Usage: CLASSIC_LEVEL_DIR=<dir> node export-themes.mjs <leveldb> <out dir>');
  process.exit(2);
}
const { ClassicLevel } = createRequire(join(process.env.CLASSIC_LEVEL_DIR, '/'))('classic-level');

// T3 Code stops loading theme files past 32 of them.
const MAX_THEME_FILES = 32;
const KEYS = { themes: 't3code:themes:v1', halves: 't3code:theme-halves:v1' };

// Chromium stores each localStorage entry as "_<origin>\0\1<key>"; the value
// starts with 0 for UTF-16LE text or 1 for Latin-1 text.
async function readLocalStorage(path) {
  const db = new ClassicLevel(path, { keyEncoding: 'buffer', valueEncoding: 'buffer', createIfMissing: false });
  const found = {};
  try {
    for await (const [key, value] of db.iterator()) {
      const name = key.toString('latin1');
      for (const [field, wanted] of Object.entries(KEYS)) {
        if (!name.startsWith('_t3code://') || !name.endsWith(`\x00\x01${wanted}`)) continue;
        found[field] = value[0] === 0
          ? value.subarray(1).toString('utf16le')
          : value.subarray(1).toString('latin1');
      }
    }
  } finally {
    await db.close();
  }
  return found;
}

function slug(text) {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/, '');
}

function themeFile(name, appearance, colors, variants) {
  return {
    version: 1,
    name: name.slice(0, 48),
    appearance,
    colors,
    ...(variants && Object.keys(variants).length > 0 ? { variants } : {}),
  };
}

const stored = await readLocalStorage(dbPath);
if (!stored.themes) {
  console.error(`No ${KEYS.themes} entry found: import a theme in T3 Code first.`);
  process.exit(1);
}

const imported = JSON.parse(stored.themes);
const files = new Map();
for (const theme of imported) {
  const id = slug(theme.label);
  if (!id || files.has(id)) {
    console.error(`Skipping "${theme.label}": its file name ${id || '(empty)'} is taken.`);
    continue;
  }
  files.set(id, themeFile(theme.label, theme.appearance, theme.colors, theme.variants));
}

// The light/dark pair picked in Settings becomes one theme with both variants.
const halves = stored.halves ? JSON.parse(stored.halves) : {};
// A half can be a theme of the other appearance that has a variant for it.
const colorsFor = (theme, appearance) =>
  theme?.appearance === appearance ? theme.colors : theme?.variants?.[appearance];
const light = imported.find((theme) => theme.id === halves.light);
const dark = imported.find((theme) => theme.id === halves.dark);
const lightColors = colorsFor(light, 'light');
const darkColors = colorsFor(dark, 'dark');
if (lightColors && darkColors) {
  const id = slug(`${light.label} ${dark.label}`);
  files.set(id, themeFile(`${light.label} + ${dark.label}`, 'dark', darkColors, { light: lightColors }));
}

if (files.size > MAX_THEME_FILES) {
  console.error(`${files.size} themes found; T3 Code loads at most ${MAX_THEME_FILES} theme files.`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  if (entry.endsWith('.json')) rmSync(join(outDir, entry));
}
for (const [id, file] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
  writeFileSync(join(outDir, `${id}.json`), `${JSON.stringify(file, null, 2)}\n`);
  console.log(`${id}.json  ${file.name}`);
}
