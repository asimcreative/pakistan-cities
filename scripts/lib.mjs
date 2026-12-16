// Renders every file in data/ from the sources in src/. Shared by the build
// script and the tests, so the tests can check that data/ is up to date.
import { readFileSync } from 'node:fs';

export const root = new URL('../', import.meta.url);

export function readJson(relativePath) {
  return JSON.parse(readFileSync(new URL(relativePath, root), 'utf8'));
}

export function loadSources() {
  return {
    provinces: readJson('src/provinces.json'),
    cities: readJson('src/cities.json'),
  };
}

/** Plain code-unit order on the English name, then the province ISO code. */
export function compareCities(a, b) {
  if (a.name !== b.name) {
    return a.name < b.name ? -1 : 1;
  }

  if (a.province !== b.province) {
    return a.province < b.province ? -1 : 1;
  }

  return 0;
}

/** Cities sorted and numbered. Ids follow alphabetical order. */
export function numberedCities(cities) {
  return [...cities].sort(compareCities).map((city, index) => ({
    id: index + 1,
    name: city.name,
    ...(city.name_ur ? { name_ur: city.name_ur } : {}),
    province: city.province,
  }));
}

function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function csvField(value) {
  const text = value === undefined || value === null ? '' : String(value);

  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function sqlString(value) {
  if (value === undefined || value === null) {
    return 'NULL';
  }

  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
}

export function renderProvincesJson({ provinces }) {
  return json(provinces);
}

export function renderCitiesJson({ cities }) {
  return json(numberedCities(cities));
}

export function renderCitiesCsv({ provinces, cities }) {
  const byIso = new Map(provinces.map((p) => [p.iso, p]));
  const rows = [['id', 'name', 'name_ur', 'province', 'province_name']];

  for (const city of numberedCities(cities)) {
    rows.push([city.id, city.name, city.name_ur, city.province, byIso.get(city.province).name]);
  }

  return `${rows.map((row) => row.map(csvField).join(',')).join('\n')}\n`;
}

export function renderSql({ provinces, cities }) {
  const byIso = new Map(provinces.map((p) => [p.iso, p]));
  const numbered = numberedCities(cities);

  const provinceRows = provinces.map(
    (p) =>
      `  (${p.id}, ${sqlString(p.name)}, ${sqlString(p.name_ur)}, ${sqlString(p.code)}, ${sqlString(p.iso)}, ${sqlString(p.type)})`,
  );

  const cityRows = numbered.map(
    (c) => `  (${c.id}, ${byIso.get(c.province).id}, ${sqlString(c.name)}, ${sqlString(c.name_ur)})`,
  );

  return `-- Pakistan provinces, territories and cities.
-- https://github.com/asimcreative/pakistan-cities
-- Built from src/ by scripts/build.mjs. Do not edit by hand.
--
-- MySQL 5.7+ / MariaDB 10.3+. Creates two tables, \`provinces\` and \`cities\`.
-- The script stops if either table already exists, so it never overwrites data.

SET NAMES utf8mb4;

CREATE TABLE \`provinces\` (
  \`id\` TINYINT UNSIGNED NOT NULL,
  \`name\` VARCHAR(64) NOT NULL,
  \`name_ur\` VARCHAR(64) NULL,
  \`code\` VARCHAR(3) NOT NULL,
  \`iso\` VARCHAR(5) NOT NULL,
  \`type\` ENUM('province', 'territory') NOT NULL,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`provinces_code_unique\` (\`code\`),
  UNIQUE KEY \`provinces_iso_unique\` (\`iso\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE \`cities\` (
  \`id\` SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`province_id\` TINYINT UNSIGNED NOT NULL,
  \`name\` VARCHAR(100) NOT NULL,
  \`name_ur\` VARCHAR(100) NULL,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`cities_province_id_name_unique\` (\`province_id\`, \`name\`),
  KEY \`cities_name_index\` (\`name\`),
  CONSTRAINT \`cities_province_id_foreign\` FOREIGN KEY (\`province_id\`) REFERENCES \`provinces\` (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`provinces\` (\`id\`, \`name\`, \`name_ur\`, \`code\`, \`iso\`, \`type\`) VALUES
${provinceRows.join(',\n')};

INSERT INTO \`cities\` (\`id\`, \`province_id\`, \`name\`, \`name_ur\`) VALUES
${cityRows.join(',\n')};
`;
}

/** Every built file in data/, keyed by its path relative to the repo root. */
export function renderAll(sources = loadSources()) {
  return {
    'data/provinces.json': renderProvincesJson(sources),
    'data/cities.json': renderCitiesJson(sources),
    'data/cities.csv': renderCitiesCsv(sources),
    'data/pakistan_cities.sql': renderSql(sources),
  };
}
