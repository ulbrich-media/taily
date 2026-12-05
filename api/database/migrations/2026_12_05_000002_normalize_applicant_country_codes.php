<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The applicant's country is now an ISO 3166-1 alpha-2 code from a list.
 * Earlier it was free text or a lowercase code copied from the Person:
 * two letters become uppercase, anything else is cleared.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('adoptions')->where('applicant_country_code', '!=', '')->orderBy('id')->each(function ($row) {
            $code = strtoupper(trim((string) $row->applicant_country_code));

            DB::table('adoptions')->where('id', $row->id)->update([
                'applicant_country_code' => preg_match('/^[A-Z]{2}$/', $code) ? $code : '',
            ]);
        });
    }

    public function down(): void
    {
        // Nothing to restore: the old values were not kept.
    }
};
