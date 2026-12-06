<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * `export_settings` was already a generic key/value store; it becomes the
     * one table for all instance settings (export mapping, legal documents).
     */
    public function up(): void
    {
        Schema::rename('export_settings', 'instance_settings');
    }

    public function down(): void
    {
        Schema::rename('instance_settings', 'export_settings');
    }
};
