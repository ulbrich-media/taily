<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('animal_types', function (Blueprint $table) {
            $table->string('icon')->nullable()->after('tiervermittlung_species');
        });

        // Until now the icon was derived from the export mapping; keep it.
        DB::table('animal_types')
            ->whereIn('tiervermittlung_species', ['dog', 'cat', 'small', 'bird', 'reptile', 'horse', 'fish'])
            ->update(['icon' => DB::raw('tiervermittlung_species')]);
    }

    public function down(): void
    {
        Schema::table('animal_types', function (Blueprint $table) {
            $table->dropColumn('icon');
        });
    }
};
