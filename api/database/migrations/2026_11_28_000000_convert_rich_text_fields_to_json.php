<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextConverter;
use Taily\Support\RichText\RichTextField;
use Taily\Support\RichText\RichTextRenderer;

/**
 * Moves the Markdown fields (contract body, animal description) to the
 * Tiptap JSON document, via Markdown → HTML → document. (The field group
 * intro it once converted was removed before Case Files were published.)
 * The result is sanitized for the field, so whatever it does not allow
 * (links in a contract body, for example) is flattened to text. Empty stays
 * `''`. Values that already are a document are skipped, so a rerun is
 * harmless. The JSON is several times longer than the text it holds, so the
 * description grows to `mediumText` (the contract body already is `longText`).
 */
return new class extends Migration
{
    /** Table, column and field of each Markdown value. */
    private const FIELDS = [
        ['contract_templates', 'body', RichTextField::ContractBody],
        ['animals', 'publish_description', RichTextField::AnimalDescription],
    ];

    public function up(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            $table->mediumText('publish_description')->nullable()->change();
        });

        $converter = new RichTextConverter;

        foreach (self::FIELDS as [$table, $column, $field]) {
            $this->convert($table, $column, fn (string $old) => RichText::encode($converter->fromMarkdown($old, $field)));
        }
    }

    /**
     * Back to Markdown. Formatting Markdown cannot hold is lost.
     */
    public function down(): void
    {
        $renderer = new RichTextRenderer;

        foreach (self::FIELDS as [$table, $column, $field]) {
            DB::table($table)->whereNotNull($column)->where($column, '!=', '')->orderBy('id')->chunk(100, function ($rows) use ($table, $column, $field, $renderer) {
                foreach ($rows as $row) {
                    $doc = RichText::parse($row->{$column});

                    if ($doc !== null) {
                        DB::table($table)->where('id', $row->id)->update([
                            $column => $renderer->toMarkdown($doc, $field),
                        ]);
                    }
                }
            });
        }
    }

    /**
     * @param  callable(string): string  $convert
     */
    private function convert(string $table, string $column, callable $convert): void
    {
        // Ids are uuids: chunkById pages by the primary key and survives the updates.
        DB::table($table)->whereNotNull($column)->where($column, '!=', '')->chunkById(100, function ($rows) use ($table, $column, $convert) {
            foreach ($rows as $row) {
                $old = (string) $row->{$column};

                if (RichText::parse($old) !== null) {
                    continue;
                }

                DB::table($table)->where('id', $row->id)->update([$column => $convert($old)]);
            }
        });
    }
};
