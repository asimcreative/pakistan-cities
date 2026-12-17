# Pakistan Cities List: provinces and cities of Pakistan as JSON, CSV and MySQL

pakistan-cities is a free, open-source list of Pakistan's 7 provinces and territories and 172 cities, with Urdu names, for developers building checkout forms and address dropdowns. It gives you the same data as JSON, CSV and a MySQL file, plus a Laravel seeder and a province-to-city dropdown example, and is built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

[![CI](https://github.com/asimcreative/pakistan-cities/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/pakistan-cities/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![Data: JSON | CSV | SQL](https://img.shields.io/badge/data-JSON%20%7C%20CSV%20%7C%20SQL-informational.svg)](data) [![Cities: 172](https://img.shields.io/badge/cities-172-brightgreen.svg)](data/cities.json)

**Website:** search the full list and download it at **https://asimcreative.github.io/pakistan-cities/** · **Live demo:** try the province → city dropdown at **https://asimcreative.github.io/pakistan-cities/examples/dropdown.html** · **Download:** [`cities.json`](data/cities.json), [`cities.csv`](data/cities.csv), [`pakistan_cities.sql`](data/pakistan_cities.sql)

[![Pakistan province and city dropdown demo: Sindh and Karachi selected, the JSON the form sends, and download links for the data files](docs/screenshot.webp)](https://asimcreative.github.io/pakistan-cities/examples/dropdown.html)

Every address form in Pakistan needs a province dropdown and a city list, and most projects end up typing one by hand. This repository gives you a ready-made starting list in the format your stack already uses. All formats are built from one source file, so they always match each other.

## Contents

- [What's included](#whats-included)
- [What this list is, and is not](#what-this-list-is-and-is-not)
- [Formats](#formats)
- [Usage](#usage)
  - [JavaScript / TypeScript](#javascript--typescript)
  - [Dependent dropdown in plain HTML](#dependent-dropdown-in-plain-html)
  - [Laravel](#laravel)
  - [MySQL](#mysql)
  - [CSV](#csv)
- [Notes on the data](#notes-on-the-data)
- [FAQ](#faq)
- [Contributing](#contributing)
- [License](#license)

## What's included

**7 provinces and territories** and **172 cities**, with Urdu names for 117 of the cities.

| Province / territory | Code | ISO 3166-2 | Type | Cities | With Urdu name |
| --- | --- | --- | --- | ---: | ---: |
| Punjab | `PB` | `PK-PB` | province | 68 | 42 |
| Sindh | `SD` | `PK-SD` | province | 34 | 24 |
| Khyber Pakhtunkhwa | `KP` | `PK-KP` | province | 28 | 23 |
| Balochistan | `BA` | `PK-BA` | province | 23 | 18 |
| Islamabad Capital Territory | `IS` | `PK-IS` | territory | 1 | 1 |
| Gilgit-Baltistan | `GB` | `PK-GB` | territory | 8 | 3 |
| Azad Jammu and Kashmir | `AJK` | `PK-JK` | territory | 10 | 6 |

The cities are the provincial capitals, the large cities and a set of well-known towns and district headquarters. The list is not exhaustive. A checkout form should still let people type a town that is not listed. The [HTML example](examples/dropdown.html) shows one way to do that.

## What this list is, and is not

- **A selection, not a complete gazetteer.** It has 172 cities and towns. Pakistan has many more towns, and this list does not try to cover every district headquarters or tehsil.
- **Urdu names are incomplete.** 117 cities have an Urdu name and 55 cities have no Urdu name yet. The ones without are easy to find: `cities.filter((c) => !c.name_ur)`.
- **No recorded source.** The repository does not record where each entry or spelling came from, and it has not been compared line by line with an official list such as the census tables of the Pakistan Bureau of Statistics. Treat it as a convenient list for address forms, not as an authoritative reference.
- **The tests check consistency, not facts.** `npm test` checks the structure (no duplicates, every city has a valid province, the list is sorted, Urdu names use Urdu letters, `data/` matches `src/`). It cannot tell whether a town is in the right province or a spelling is right.

If you spot a wrong province, a misspelling, a missing town or a better Urdu spelling, please [open an issue](https://github.com/asimcreative/pakistan-cities/issues) or a pull request (see [Contributing](#contributing)). Corrections that cite a source are the most useful.

## Formats

| File | Contents |
| --- | --- |
| [`data/provinces.json`](data/provinces.json) | Provinces and territories |
| [`data/cities.json`](data/cities.json) | Cities, sorted alphabetically |
| [`data/cities.csv`](data/cities.csv) | Cities as CSV (UTF-8, header row) |
| [`data/pakistan_cities.sql`](data/pakistan_cities.sql) | MySQL / MariaDB `CREATE TABLE` and `INSERT` statements for both tables, with a foreign key |

### Province fields

```json
{ "id": 1, "name": "Punjab", "name_ur": "پنجاب", "code": "PB", "iso": "PK-PB", "type": "province", "capital": "Lahore" }
```

| Field | Description |
| --- | --- |
| `id` | Fixed number from 1 to 7. Used as the foreign key in the SQL file. |
| `name` | English name. |
| `name_ur` | Urdu name. Present for every province except Islamabad Capital Territory. |
| `code` | Short code commonly used in Pakistan (see [notes](#notes-on-the-data)). |
| `iso` | ISO 3166-2:PK subdivision code. |
| `type` | `province` or `territory`. |
| `capital` | Name of the capital. It is always listed in `cities.json`. |

### City fields

```json
{ "id": 68, "name": "Karachi", "name_ur": "کراچی", "province": "PK-SD" }
```

| Field | Description |
| --- | --- |
| `id` | Position in the alphabetical list. See the note on ids under [Notes on the data](#notes-on-the-data) before storing it. |
| `name` | English name. |
| `name_ur` | Urdu name. Left out where no spelling has been added yet, so it is missing for 55 cities. |
| `province` | ISO code of the province or territory, matching `iso` in `provinces.json`. |

The CSV has the columns `id,name,name_ur,province,province_name`.

## Usage

Download the files from [`data/`](data), or load them straight from GitHub through jsDelivr:

```text
https://cdn.jsdelivr.net/gh/asimcreative/pakistan-cities@main/data/provinces.json
https://cdn.jsdelivr.net/gh/asimcreative/pakistan-cities@main/data/cities.json
```

Replace `@main` with a release tag to pin a version.

### JavaScript / TypeScript

```ts
import provinces from './data/provinces.json';
import cities from './data/cities.json';

// Cities for one province, already sorted
const sindh = cities.filter((city) => city.province === 'PK-SD');

// Group once for a dependent dropdown
const byProvince = Object.groupBy(cities, (city) => city.province);
byProvince['PK-KP']?.map((city) => city.name); // ['Abbottabad', 'Bannu', ...]

// Look up a province from a city
const lahore = cities.find((city) => city.name === 'Lahore');
provinces.find((p) => p.iso === lahore?.province)?.name; // 'Punjab'
```

`Object.groupBy` needs Node 21+ or a current browser. Use `reduce` on older runtimes.

### Dependent dropdown in plain HTML

[`examples/dropdown.html`](examples/dropdown.html) is a complete province-to-city dropdown with no dependencies. It also offers an "Other" option for towns that are not listed. To try it, serve the repository root over HTTP so the page can fetch `data/`:

```bash
npx serve .
# then open http://localhost:3000/examples/dropdown.html
```

### Laravel

[`examples/laravel/`](examples/laravel) has a migration and a seeder.

1. Copy `data/provinces.json` and `data/cities.json` to `database/data/pakistan/`.
2. Copy `2026_01_01_000000_create_provinces_and_cities_tables.php` to `database/migrations/` and copy `PakistanCitiesSeeder.php` to `database/seeders/`.
3. Run:

```bash
php artisan migrate
php artisan db:seed --class=PakistanCitiesSeeder
```

The seeder upserts on the province id and on `(province_id, name)`, so you can run it again after updating the JSON files. Existing city ids are kept.

```php
// A validation rule for a checkout form
'city' => ['required', Rule::exists('cities', 'name')->where('province_id', $request->integer('province_id'))],
```

### MySQL

```bash
mysql -u root my_database < data/pakistan_cities.sql
```

This creates the `provinces` and `cities` tables (InnoDB, `utf8mb4`) and fills them. It stops with an error if either table already exists, so it never overwrites existing data.

```sql
SELECT c.name, c.name_ur
FROM cities c
JOIN provinces p ON p.id = c.province_id
WHERE p.code = 'KP'
ORDER BY c.name;
```

### CSV

The CSV is UTF-8 without a byte order mark. In Excel, open it with **Data > From Text/CSV** and choose UTF-8 so the Urdu names display correctly.

## Notes on the data

- **ISO codes.** The `iso` field uses the ISO 3166-2:PK subdivision codes: `PK-PB`, `PK-SD`, `PK-KP`, `PK-BA`, `PK-IS`, `PK-GB` and `PK-JK`.
- **Short codes are a convention.** `PB`, `SD`, `KP`, `BA`, `IS` and `GB` are the ISO codes without the `PK-` prefix. `AJK` is the abbreviation in common use for Azad Jammu and Kashmir, whose ISO code is `PK-JK`. These short codes are not an official standard. Use `iso` when you need a stable identifier.
- **Former FATA.** The former tribal areas were merged into Khyber Pakhtunkhwa in 2018, so towns such as Landi Kotal, Miramshah and Wana are listed under `PK-KP`.
- **Common names.** Cities use the name people write on an address, for example **Nawabshah** (district: Shaheed Benazirabad), **Mingora** (Swat) and **Wah Cantonment**.
- **Urdu spellings.** Some Urdu names are written with or without a space, for example فیصل آباد. Each city has one spelling. `name_ur` is left out where no spelling has been added yet.
- **Ids.** Province ids are fixed. City ids follow alphabetical order and are assigned at build time, so adding a city can change the ids of the cities after it. If you store city ids, keep your own copy (as the Laravel seeder does) and match on `name` + `province` when you update.
- **No coordinates or population.** These are left out on purpose, to keep the dataset small and easy to check.

## FAQ

### How many cities are in this Pakistan cities list?

172 cities and towns in 7 provinces and territories: the provincial capitals, the large cities and a set of well-known towns and district headquarters. It is a selection for address forms, not a complete gazetteer (see [What this list is, and is not](#what-this-list-is-and-is-not)).

### Where can I get a list of Pakistan cities in JSON?

Use [`data/cities.json`](data/cities.json) for the cities and [`data/provinces.json`](data/provinces.json) for the provinces, or load them through jsDelivr as shown under [Usage](#usage). The same data is in [`data/cities.csv`](data/cities.csv) and [`data/pakistan_cities.sql`](data/pakistan_cities.sql).

### Does it include Urdu city names?

Yes for 117 of the 172 cities, and for every province except Islamabad Capital Territory. The other 55 cities have no Urdu spelling yet; contributions are welcome.

### How do I build a province and city dropdown?

Group the cities by their `province` ISO code and refill the city list when the province changes. [`examples/dropdown.html`](examples/dropdown.html) is a complete example with no dependencies, and the [live demo](https://asimcreative.github.io/pakistan-cities/examples/dropdown.html) runs it.

### Can I use it in Laravel or MySQL?

Yes. [`examples/laravel/`](examples/laravel) has a migration and a seeder, and [`data/pakistan_cities.sql`](data/pakistan_cities.sql) creates and fills `provinces` and `cities` tables in MySQL or MariaDB.

### Is the data free and official?

It is free under the MIT licence. It is not an official list: the repository does not record a source for each entry, so treat it as a convenient list for address forms and report any mistake you find.

## Contributing

Corrections and additions are welcome, by [issue](https://github.com/asimcreative/pakistan-cities/issues) or pull request. A missing town, a wrong province, a misspelling or an Urdu name for one of the 55 cities without one all help.

1. Edit **only** the files in `src/`: `src/cities.json` or `src/provinces.json`. Keep `src/cities.json` sorted by name.
2. Rebuild the files in `data/` and run the checks:

```bash
npm run build   # rebuilds everything in data/
npm test        # validates src/ and checks that data/ is in sync
```

The tests check that no city is listed twice in the same province, that every city's province exists, that the list is sorted, that Urdu names use Urdu letters, and that every file in `data/` matches `src/`. No `npm install` is needed: the scripts use only Node's standard library (Node 18+).

Please mention a source in your pull request when you add a city or change a spelling.

## License

MIT. Copyright (c) 2026 [Muhammad Asim Saleem](https://www.asimsaleem.dev). See [LICENSE](LICENSE).
