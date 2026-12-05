<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextConverter;
use Taily\Support\RichText\RichTextField;

/**
 * Info Blocks ("Hinweise") get a rich text `content`; their plain-text label
 * becomes the content, and the label stays as a short summary for lists.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('field_definitions', function (Blueprint $table) {
            $table->mediumText('content')->nullable()->after('help');
        });

        $converter = new RichTextConverter;

        DB::table('field_definitions')->where('type', 'info')->orderBy('id')->each(function ($row) use ($converter) {
            DB::table('field_definitions')->where('id', $row->id)->update([
                'content' => RichText::encode($converter->fromPlainText((string) $row->label, RichTextField::AdoptionFieldInfo)),
                'label' => Str::limit((string) $row->label, 120),
            ]);
        });
    }

    public function down(): void
    {
        Schema::table('field_definitions', function (Blueprint $table) {
            $table->dropColumn('content');
        });
    }
};
