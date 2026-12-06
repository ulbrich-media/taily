<?php

namespace Database\Seeders;

use Database\Seeders\Support\SeedRichText;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Taily\Support\LegalDocuments;

/**
 * The data protection statement and the imprint in content mode, with
 * nonsense text that uses the whole Document profile. The link URL is kept
 * as well, as both modes keep their data.
 */
class LegalDocumentSeeder extends Seeder
{
    use WithoutModelEvents;

    private const TOPICS = [
        LegalDocuments::PRIVACY => 'Datenschutz',
        LegalDocuments::IMPRINT => 'Impressum',
    ];

    public function run(): void
    {
        foreach (LegalDocuments::DOCUMENTS as $document) {
            app(LegalDocuments::class)->save($document, [
                'mode' => LegalDocuments::MODE_CONTENT,
                'url' => 'https://example.org/'.$document,
                'content' => SeedRichText::document(self::TOPICS[$document]),
            ]);
        }
    }
}
