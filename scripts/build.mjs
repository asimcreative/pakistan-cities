// Rebuilds data/ from src/provinces.json and src/cities.json.
//
//   node scripts/build.mjs          write the files
//   node scripts/build.mjs --check  exit with code 1 if data/ is out of date
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderAll, root } from './lib.mjs';

const check = process.argv.includes('--check');
const files = renderAll();
const stale = [];

mkdirSync(new URL('data/', root), { recursive: true });

for (const [path, contents] of Object.entries(files)) {
  const url = new URL(path, root);
  const current = existsSync(url) ? readFileSync(url, 'utf8').replace(/\r\n/g, '\n') : null;

  if (current === contents) {
    continue;
  }

  stale.push(path);

  if (!check) {
    writeFileSync(url, contents);
  }
}

if (check) {
  if (stale.length > 0) {
    console.error(`Out of date: ${stale.join(', ')}. Run "npm run build".`);
    process.exit(1);
  }

  console.log('data/ is up to date.');
} else {
  console.log(stale.length > 0 ? `Wrote ${stale.join(', ')}` : 'data/ is already up to date.');
}
