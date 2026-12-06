<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('adoptions', function (Blueprint $table) {
            $table->boolean('payment_received')->default(false)->after('pre_inspection_confirmed_by');
            $table->decimal('payment_amount', 10, 2)->nullable()->after('payment_received');
            // MySQL forbids a default on TEXT columns: add nullable, backfill, then make NOT NULL.
            $table->text('payment_notes')->nullable()->after('payment_amount');
        });

        DB::table('adoptions')->update(['payment_notes' => '']);

        Schema::table('adoptions', function (Blueprint $table) {
            $table->text('payment_notes')->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('adoptions', function (Blueprint $table) {
            $table->dropColumn(['payment_received', 'payment_amount', 'payment_notes']);
        });
    }
};
