<?php

namespace Taily\Tests\Unit\RichText;

use PHPUnit\Framework\TestCase;
use Taily\Support\RichText\RichTextField;

/**
 * Guards that the frontend `richTextFeatures` (frontend/src/lib/richText.ts)
 * offers exactly what RichTextField allows.
 */
class RichTextFeatureParityTest extends TestCase
{
    private const FRONTEND_KEYS = [
        'contractBody' => RichTextField::ContractBody,
        'groupIntro' => RichTextField::AdoptionFieldGroupIntro,
        'animalDescription' => RichTextField::AnimalDescription,
        'legalDocument' => RichTextField::LegalDocument,
    ];

    private function source(): string
    {
        $path = dirname(__DIR__, 4).'/frontend/src/lib/richText.ts';
        $this->assertFileExists($path);

        return (string) file_get_contents($path);
    }

    /**
     * @return list<string>
     */
    private function quoted(string $list): array
    {
        preg_match_all("/'([^']+)'/", $list, $matches);

        return $matches[1];
    }

    public function test_every_field_has_the_same_features_in_the_frontend(): void
    {
        $source = $this->source();

        $this->assertSame(
            count(RichTextField::cases()),
            count(self::FRONTEND_KEYS),
            'Map every RichTextField case to a frontend key.'
        );

        foreach (self::FRONTEND_KEYS as $key => $field) {
            $this->assertSame(1, preg_match('/\b'.$key.':\s*\[([^\]]*)\]/', $source, $m), $key);

            $frontend = $this->quoted($m[1]);
            $backend = $field->features();
            sort($frontend);
            sort($backend);

            $this->assertSame($backend, $frontend, $key);
        }
    }

    public function test_the_frontend_feature_vocabulary_and_heading_levels_match(): void
    {
        $source = $this->source();

        $this->assertSame(1, preg_match('/RICH_TEXT_FEATURES\s*=\s*\[([^\]]*)\]/', $source, $m));
        $this->assertEqualsCanonicalizing(
            [RichTextField::BOLD, RichTextField::ITALIC, RichTextField::HEADING, RichTextField::LIST, RichTextField::LINK],
            $this->quoted($m[1])
        );

        $this->assertSame(1, preg_match('/RICH_TEXT_HEADING_LEVELS\s*=\s*\[([^\]]*)\]/', $source, $m));
        $this->assertSame(
            RichTextField::HEADING_LEVELS,
            array_map('intval', array_map('trim', explode(',', $m[1])))
        );
    }
}
