// Save the themes imported in the T3 Code desktop app as T3 Code theme
// files, in the format of Settings → Appearance → "Export theme file", so
// Settings can import them back with everything, syntax colors included.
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

const KEYS = { themes: 't3code:themes:v1', theme: 't3code:theme', halves: 't3code:theme-halves:v1' };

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
    .replace(/^-+|-+$/g, '');
}

const stored = await readLocalStorage(dbPath);
if (!stored.themes) {
  console.error(`No ${KEYS.themes} entry found: import a theme in T3 Code first.`);
  process.exit(1);
}

const themes = JSON.parse(stored.themes);
const files = new Map();
for (const theme of themes) {
  // Two themes with the same name keep apart by their unique id.
  const name = files.has(slug(theme.label)) || !slug(theme.label) ? theme.id : slug(theme.label);
  // Same fields and order as T3 Code's own theme export.
  files.set(name, {
    version: 1,
    id: theme.id,
    name: theme.label,
    appearance: theme.appearance,
    colors: theme.colors,
    ...(theme.variants ? { variants: theme.variants } : {}),
    ...(theme.collection ? { collection: theme.collection } : {}),
    ...(theme.managed ? { managed: true } : {}),
    ...(theme.css ? { css: theme.css } : {}),
    ...(theme.syntax ? { syntax: theme.syntax } : {}),
  });
}

mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  if (entry.endsWith('.json')) rmSync(join(outDir, entry));
}
for (const [name, file] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
  writeFileSync(join(outDir, `${name}.json`), `${JSON.stringify(file, null, 2)}\n`);
}
console.log(`Saved ${files.size} themes to ${outDir}`);

// The theme picked in Settings, to pick again after importing.
const label = (id) => themes.find((theme) => theme.id === id)?.label ?? id ?? null;
const halves = stored.halves ? JSON.parse(stored.halves) : {};
const selection = { theme: label(stored.theme), light: label(halves.light), dark: label(halves.dark) };
writeFileSync(join(outDir, '..', 'selection.json'), `${JSON.stringify(selection, null, 2)}\n`);
console.log(`Selected: ${JSON.stringify(selection)}`);
