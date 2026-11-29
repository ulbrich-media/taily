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
        $icons = [
            'dog' => 'dog',
            'cat' => 'cat',
            'small' => 'rabbit',
            'bird' => 'bird',
            'reptile' => 'turtle',
            'horse' => 'paw',
            'fish' => 'fish',
        ];

        foreach ($icons as $species => $icon) {
            DB::table('animal_types')
                ->where('tiervermittlung_species', $species)
                ->update(['icon' => $icon]);
        }
    }

    public function down(): void
    {
        Schema::table('animal_types', function (Blueprint $table) {
            $table->dropColumn('icon');
        });
    }
};
