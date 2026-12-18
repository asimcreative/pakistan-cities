import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { compareCities, loadSources, renderAll, root } from '../scripts/lib.mjs';

const { provinces, cities } = loadSources();
const isoCodes = new Set(provinces.map((p) => p.iso));

describe('provinces', () => {
  it('has the seven provinces and territories', () => {
    assert.equal(provinces.length, 7);
  });

  it('has unique ids, names, codes and ISO codes', () => {
    for (const key of ['id', 'name', 'code', 'iso']) {
      const values = provinces.map((p) => p[key]);
      assert.equal(new Set(values).size, values.length, `duplicate ${key}`);
    }
  });

  it('uses ISO 3166-2:PK codes and known types', () => {
    for (const p of provinces) {
      assert.match(p.iso, /^PK-[A-Z]{2}$/, p.name);
      assert.ok(['province', 'territory'].includes(p.type), `${p.name} type`);
    }
  });

  it('lists each capital as a city of that province', () => {
    for (const p of provinces) {
      assert.ok(
        cities.some((c) => c.name === p.capital && c.province === p.iso),
        `${p.capital} missing from ${p.name}`,
      );
    }
  });
});

describe('cities', () => {
  it('only has known fields with the right types', () => {
    for (const c of cities) {
      assert.deepEqual(
        Object.keys(c).filter((k) => !['name', 'name_ur', 'province'].includes(k)),
        [],
        `${c.name} has unknown fields`,
      );
      assert.equal(typeof c.name, 'string');
      assert.equal(c.name, c.name.trim(), `${c.name} has surrounding spaces`);
      assert.match(c.name, /^[A-Z][A-Za-z' -]*[a-z]$/, `${c.name} has unexpected characters`);
    }
  });

  it('has no duplicate city + province', () => {
    const seen = new Set();

    for (const c of cities) {
      const key = `${c.name}|${c.province}`;
      assert.ok(!seen.has(key), `duplicate: ${c.name} (${c.province})`);
      seen.add(key);
    }
  });

  it('only uses provinces that exist', () => {
    for (const c of cities) {
      assert.ok(isoCodes.has(c.province), `${c.name}: unknown province ${c.province}`);
    }
  });

  it('is sorted alphabetically by name', () => {
    for (let i = 1; i < cities.length; i += 1) {
      assert.ok(
        compareCities(cities[i - 1], cities[i]) < 0,
        `"${cities[i - 1].name}" should come after "${cities[i].name}"`,
      );
    }
  });

  it('writes Urdu names in Urdu letters only', () => {
    // Arabic-script block plus spaces; rejects Arabic kaf/yeh/heh (U+0643,
    // U+064A, U+0647), which look similar but are not the Urdu letters.
    for (const item of [...provinces, ...cities]) {
      if (item.name_ur === undefined) {
        continue;
      }

      assert.match(item.name_ur, /^[؀-ۿ]+(?: [؀-ۿ]+)*$/, `${item.name}: ${item.name_ur}`);
      assert.doesNotMatch(item.name_ur, /[كيه]/, `${item.name}: Arabic letter form in ${item.name_ur}`);
      assert.equal(item.name_ur, item.name_ur.normalize('NFC'), `${item.name}: not NFC`);
    }
  });
});

describe('built files', () => {
  for (const [path, expected] of Object.entries(renderAll())) {
    it(`${path} is in sync with src/`, () => {
      const actual = readFileSync(new URL(path, root), 'utf8').replace(/\r\n/g, '\n');
      assert.ok(actual === expected, `${path} is out of date. Run "npm run build".`);
    });
  }

  it('cities.json and cities.csv agree on ids and names', () => {
    const json = JSON.parse(readFileSync(new URL('data/cities.json', root), 'utf8'));
    const csv = readFileSync(new URL('data/cities.csv', root), 'utf8').trim().split(/\r?\n/).slice(1);

    assert.equal(json.length, cities.length);
    assert.equal(csv.length, cities.length);
    json.forEach((city, index) => {
      assert.equal(city.id, index + 1);
      assert.ok(csv[index].startsWith(`${city.id},${city.name},`), `CSV row ${index + 1}`);
    });
  });
});

describe('README', () => {
  const readme = readFileSync(new URL('README.md', root), 'utf8');
  const withUrdu = cities.filter((c) => c.name_ur !== undefined).length;

  it('states the current totals', () => {
    assert.ok(readme.includes(`**${cities.length} cities**`), `README should say **${cities.length} cities**`);
    assert.ok(readme.includes(`cities-${cities.length}-`), 'README badge city count');
    assert.ok(readme.includes(`Urdu names for ${withUrdu} of the cities`), `README should say ${withUrdu} Urdu names`);
  });

  it('states how many cities have no Urdu name and how big the list is', () => {
    const missing = cities.length - withUrdu;
    assert.ok(readme.includes(`It has ${cities.length} cities and towns.`), 'README list size');
    assert.ok(readme.includes(`${withUrdu} cities have an Urdu name and ${missing} cities have no Urdu name yet`), `README should say ${missing} cities have no Urdu name`);
    assert.ok(readme.includes(`so it is missing for ${missing} cities`), 'README name_ur field note');
    assert.ok(readme.includes(`an Urdu name for one of the ${missing} cities without one`), 'README contributing note');
  });

  it('has the right counts in the province table', () => {
    for (const p of provinces) {
      const list = cities.filter((c) => c.province === p.iso);
      const urdu = list.filter((c) => c.name_ur !== undefined).length;
      const row = `| ${p.name} | \`${p.code}\` | \`${p.iso}\` | ${p.type} | ${list.length} | ${urdu} |`;
      assert.ok(readme.includes(row), `README row for ${p.name} should be: ${row}`);
    }
  });
});

describe('landing page', () => {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  const withUrdu = cities.filter((c) => c.name_ur !== undefined).length;
  const missing = cities.length - withUrdu;

  it('states the current totals in the static text and FAQ', () => {
    assert.ok(html.includes(`<b data-stat="cities">${cities.length}</b>`), 'cities stat');
    assert.ok(html.includes(`<b data-stat="provinces">${provinces.length}</b>`), 'provinces stat');
    assert.ok(html.includes(`<b data-stat="urdu">${withUrdu}</b>`), 'Urdu stat');
    assert.ok(html.includes(`${cities.length} Pakistan cities in ${provinces.length} provinces and territories`), 'meta description');
    assert.ok(html.includes(`Urdu names for ${withUrdu} cities`), 'JSON-LD description');
    assert.ok(html.includes(`Yes for ${withUrdu} of the ${cities.length} cities`), 'Urdu FAQ answer');
    assert.ok(html.includes(`The other ${missing} cities have no Urdu spelling yet`), 'missing Urdu FAQ answer');
  });

  it('finds Urdu names typed with Arabic letters or vowel marks', () => {
    const source = html.match(/const foldUrdu = (\(s\) => .+);\n/)[1];
    const foldUrdu = new Function(`return ${source}`)();
    const find = (query) => cities.filter((c) => c.name_ur && foldUrdu(c.name_ur).includes(foldUrdu(query))).map((c) => c.name);

    assert.deepEqual(find('كراچي'), ['Karachi']); // Arabic kaf and yeh
    assert.deepEqual(find('لاهور'), ['Lahore']); // Arabic heh for heh goal
    assert.deepEqual(find('ٹهٹهہ'), ['Thatta']); // Arabic heh for do-chashmi heh
    assert.deepEqual(find('کَراچی'), ['Karachi']); // zabar
    assert.deepEqual(find('کراچی'), ['Karachi']); // already Urdu
  });

  it('has the same questions in the visible FAQ and the FAQPage data', () => {
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">\s*(\{\s*"@context": "https:\/\/schema.org",\s*"@type": "FAQPage"[\s\S]*?)<\/script>/)[1]);
    const visible = [...html.matchAll(/<div class="card"><h3>([^<]+)<\/h3>/g)].map((m) => m[1]).filter((q) => q.endsWith('?'));
    assert.deepEqual(ld.mainEntity.map((q) => q.name), visible);
  });
});
