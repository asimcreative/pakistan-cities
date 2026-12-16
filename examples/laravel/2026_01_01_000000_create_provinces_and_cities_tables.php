<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Tables for the pakistan-cities dataset.
 * Copy to database/migrations/ and run `php artisan migrate`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('provinces', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary(); // fixed ids from provinces.json
            $table->string('name', 64);
            $table->string('name_ur', 64)->nullable();
            $table->string('code', 3)->unique();          // PB, SD, KP, BA, IS, GB, AJK
            $table->string('iso', 5)->unique();           // ISO 3166-2:PK, e.g. PK-PB
            $table->enum('type', ['province', 'territory']);
        });

        Schema::create('cities', function (Blueprint $table) {
            $table->id();
            $table->unsignedTinyInteger('province_id');
            $table->string('name', 100)->index();
            $table->string('name_ur', 100)->nullable();

            $table->unique(['province_id', 'name']);
            $table->foreign('province_id')->references('id')->on('provinces');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cities');
        Schema::dropIfExists('provinces');
    }
};
