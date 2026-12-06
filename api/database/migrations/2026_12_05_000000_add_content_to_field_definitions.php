<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Info Blocks ("Hinweise") get a rich text `content`; their label only names
 * them in the catalogue. The old plain-text Info Blocks are not converted:
 * the catalogue was not in use yet.
 */
return new class extends Migration
{
    public function up(): void
    {
        // Added nullable and filled, because SQLite can't add a NOT NULL
        // column without a default.
        Schema::table('field_definitions', function (Blueprint $table) {
            $table->mediumText('content')->nullable()->after('help');
        });

        DB::table('field_definitions')->update(['content' => '']);

        Schema::table('field_definitions', function (Blueprint $table) {
            $table->mediumText('content')->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('field_definitions', function (Blueprint $table) {
            $table->dropColumn('content');
        });
    }
};
