# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/).

## 1.0.2 - 2026-12-21

### Fixed

- Landing page search: Urdu names are found when typed with an Arabic keyboard layout (`ك`, `ي`, `ه` instead of `ک`, `ی`, `ہ`/`ھ`) or with vowel marks. Before, `كراچي` found nothing.
- Dropdown example: the form now sends the city the user picked or typed as `city`. Choosing "Other" used to submit `city=__other__` with the typed name in a separate `city_other` field, and a name typed before switching back to a listed city was still sent. The JSON preview is built from the form's real data.
- Dropdown example: when the data files cannot be loaded (a wrong path, no connection, or the page opened from disk) it now says so. It used to show "Loading..." for ever.

## 1.0.1 - 2026-12-16

### Changed

- README: a new section, "What this list is, and is not", says plainly that the list is a selection of 172 cities and towns, that 55 of them have no Urdu name yet, that no source is recorded for the entries, and that the tests check consistency rather than facts. It invites corrections by issue or pull request.
- README: `name_ur` is described as missing where no spelling has been added yet, instead of implying every present spelling was checked.
- Tests check that the README's counts of cities without an Urdu name match the data.

## 1.0.0 - 2026-12-16

### Added

- 7 provinces and territories with English and Urdu names, conventional short codes and ISO 3166-2:PK codes.
- 172 cities, each linked to its province or territory by ISO code, with Urdu names for 117 of them.
- Output formats: `data/provinces.json`, `data/cities.json`, `data/cities.csv` and `data/pakistan_cities.sql` (MySQL / MariaDB).
- `scripts/build.mjs` to rebuild `data/` from `src/`, and `npm test` to validate the source and check that the built files are in sync.
- Examples: a Laravel migration and seeder, and a plain HTML province-to-city dropdown.
