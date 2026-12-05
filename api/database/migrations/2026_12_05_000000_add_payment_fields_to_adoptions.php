<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('adoptions', function (Blueprint $table) {
            $table->boolean('payment_received')->default(false)->after('pre_inspection_confirmed_by');
            $table->decimal('payment_amount', 10, 2)->nullable()->after('payment_received');
            $table->text('payment_notes')->default('')->after('payment_amount');
        });
    }

    public function down(): void
    {
        Schema::table('adoptions', function (Blueprint $table) {
            $table->dropColumn(['payment_received', 'payment_amount', 'payment_notes']);
        });
    }
};
