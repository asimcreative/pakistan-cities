<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Seeds Pakistan's provinces, territories and cities from the pakistan-cities
 * dataset (https://github.com/asimcreative/pakistan-cities).
 *
 * 1. Copy data/provinces.json and data/cities.json to database/data/pakistan/.
 * 2. Copy the migration from this folder and run `php artisan migrate`.
 * 3. Run `php artisan db:seed --class=PakistanCitiesSeeder`.
 *
 * Safe to run again after updating the JSON files: rows are matched on the
 * province id and on (province_id, name), so existing ids, and anything
 * that references them, are kept.
 */
class PakistanCitiesSeeder extends Seeder
{
    public function run(): void
    {
        $provinces = array_map(fn (array $province): array => [
            'id' => $province['id'],
            'name' => $province['name'],
            'name_ur' => $province['name_ur'] ?? null,
            'code' => $province['code'],
            'iso' => $province['iso'],
            'type' => $province['type'],
        ], $this->load('provinces.json'));

        // cities.json refers to provinces by ISO code (PK-PB, PK-SD, ...).
        $provinceIds = array_column($provinces, 'id', 'iso');

        $cities = array_map(fn (array $city): array => [
            'province_id' => $provinceIds[$city['province']]
                ?? throw new RuntimeException("Unknown province {$city['province']} for {$city['name']}."),
            'name' => $city['name'],
            'name_ur' => $city['name_ur'] ?? null,
        ], $this->load('cities.json'));

        DB::transaction(function () use ($provinces, $cities): void {
            DB::table('provinces')->upsert($provinces, ['id'], ['name', 'name_ur', 'code', 'iso', 'type']);

            foreach (array_chunk($cities, 500) as $chunk) {
                DB::table('cities')->upsert($chunk, ['province_id', 'name'], ['name_ur']);
            }
        });
    }

    /** @return list<array<string, mixed>> */
    private function load(string $file): array
    {
        $path = database_path("data/pakistan/{$file}");

        if (! is_file($path)) {
            throw new RuntimeException("Missing {$path}. Copy it from the pakistan-cities data/ folder.");
        }

        return json_decode((string) file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);
    }
}
