<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Info Blocks ("Hinweise") get a rich text `content`; their plain-text label
 * becomes the content, and the label stays as a short name for the
 * catalogue. Every other field's content is `''`.
 *
 * Self-contained (docs/coding-patterns/self-contained-migrations.md): the
 * plain text → Tiptap document conversion is written out here instead of
 * using the application's rich text classes.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('field_definitions', function (Blueprint $table) {
            $table->mediumText('content')->nullable()->after('help');
        });

        DB::table('field_definitions')->where('type', 'info')->orderBy('id')->each(function ($row) {
            DB::table('field_definitions')->where('id', $row->id)->update([
                'content' => $this->toDocument((string) $row->label),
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
        DB::table('field_definitions')->where('type', 'info')->where('content', '!=', '')->orderBy('id')->each(function ($row) {
            DB::table('field_definitions')->where('id', $row->id)->update([
                'label' => Str::limit($this->toText((string) $row->content), 255),
            ]);
        });

        Schema::table('field_definitions', function (Blueprint $table) {
            $table->dropColumn('content');
        });
    }

    /**
     * Plain text as a document: blank lines split paragraphs, single line
     * breaks become hard breaks. Empty text stays `''`.
     */
    private function toDocument(string $text): string
    {
        $paragraphs = [];

        foreach (preg_split('/\R\h*\R/u', trim($text)) ?: [] as $paragraph) {
            $nodes = [];

            foreach (preg_split('/\R/u', trim($paragraph)) ?: [] as $index => $line) {
                if ($index > 0) {
                    $nodes[] = ['type' => 'hardBreak'];
                }

                if (trim($line) !== '') {
                    $nodes[] = ['type' => 'text', 'text' => trim($line)];
                }
            }

            if ($nodes !== []) {
                $paragraphs[] = ['type' => 'paragraph', 'content' => $nodes];
            }
        }

        return $paragraphs === []
            ? ''
            : json_encode(['type' => 'doc', 'content' => $paragraphs], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /** The text of a document: paragraphs separated by blank lines. */
    private function toText(string $json): string
    {
        $text = function (array $node) use (&$text): string {
            return match ($node['type'] ?? null) {
                'text' => (string) ($node['text'] ?? ''),
                'hardBreak' => "\n",
                default => implode('', array_map($text, $node['content'] ?? [])),
            };
        };

        $doc = json_decode($json, true);

        return is_array($doc)
            ? trim(implode("\n\n", array_map($text, $doc['content'] ?? [])))
            : '';
    }
};
