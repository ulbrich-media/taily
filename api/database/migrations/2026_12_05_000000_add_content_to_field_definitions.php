<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextConverter;
use Taily\Support\RichText\RichTextField;
use Taily\Support\RichText\RichTextRenderer;

/**
 * Info Blocks ("Hinweise") get a rich text `content`; their plain-text label
 * becomes the content, and the label stays as a short name for the
 * catalogue. Every other field's content is `''`.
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

        DB::table('field_definitions')->whereNull('content')->update(['content' => '']);

        Schema::table('field_definitions', function (Blueprint $table) {
            $table->mediumText('content')->nullable(false)->change();
        });
    }

    /** The text goes back into the label, as far as it fits. */
    public function down(): void
    {
        $renderer = new RichTextRenderer;

        DB::table('field_definitions')->where('type', 'info')->orderBy('id')->each(function ($row) use ($renderer) {
            $doc = RichText::parse($row->content);

            if ($doc !== null) {
                DB::table('field_definitions')->where('id', $row->id)->update([
                    'label' => Str::limit($renderer->toText($doc, RichTextField::AdoptionFieldInfo), 255),
                ]);
            }
        });

        Schema::table('field_definitions', function (Blueprint $table) {
            $table->dropColumn('content');
        });
    }
};
