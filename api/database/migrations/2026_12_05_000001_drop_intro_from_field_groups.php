<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A section intro is now an Info Block at the top of the section. Case Files
 * were not published yet, so existing intros are not carried over.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('field_groups', function (Blueprint $table) {
            $table->dropColumn('intro');
        });
    }

    public function down(): void
    {
        Schema::table('field_groups', function (Blueprint $table) {
            $table->mediumText('intro')->nullable()->after('title');
        });
    }
};
