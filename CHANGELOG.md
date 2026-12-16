# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## 1.0.0 - 2026-12-16

### Added

- 7 provinces and territories with English and Urdu names, conventional short
  codes and ISO 3166-2:PK codes.
- 172 cities, each linked to its province or territory by ISO code, with Urdu
  names for 117 of them.
- Output formats: `data/provinces.json`, `data/cities.json`,
  `data/cities.csv` and `data/pakistan_cities.sql` (MySQL / MariaDB).
- `scripts/build.mjs` to rebuild `data/` from `src/`, and `npm test` to
  validate the source and check that the built files are in sync.
- Examples: a Laravel migration and seeder, and a plain HTML province-to-city
  dropdown.
