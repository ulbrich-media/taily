<?php

namespace Taily\Tests\Unit\RichText;

use PHPUnit\Framework\TestCase;
use Taily\Support\RichText\RichTextProfile;

/**
 * Guards that the frontend `richTextProfiles` (frontend/src/lib/richText.ts)
 * offers exactly what RichTextProfile allows. The frontend key of a profile
 * is its backend value.
 */
class RichTextFeatureParityTest extends TestCase
{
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

    public function test_every_profile_has_the_same_features_in_the_frontend(): void
    {
        $source = $this->source();

        $this->assertSame(1, preg_match('/richTextProfiles\s*=\s*\{(.*?)\}\s*as const/s', $source, $block), 'richTextProfiles not found.');
        $this->assertSame(
            count(RichTextProfile::cases()),
            preg_match_all('/^\s*(\w+):\s*\[/m', $block[1]),
            'The frontend must have exactly one key per RichTextProfile case.'
        );

        foreach (RichTextProfile::cases() as $profile) {
            $key = $profile->value;
            $this->assertSame(1, preg_match('/\b'.$key.':\s*\[([^\]]*)\]/', $block[1], $m), $key);

            $frontend = $this->quoted($m[1]);
            $backend = $profile->features();
            sort($frontend);
            sort($backend);

            $this->assertSame($backend, $frontend, $key);
        }
    }

    public function test_the_frontend_line_limit_of_a_letterhead_column_matches(): void
    {
        $this->assertSame(1, preg_match('/LETTERHEAD_MAX_LINES\s*=\s*(\d+)/', $this->source(), $m));
        $this->assertSame(RichTextProfile::LETTERHEAD_MAX_LINES, (int) $m[1]);
    }

    public function test_the_frontend_feature_vocabulary_and_heading_levels_match(): void
    {
        $source = $this->source();

        $this->assertSame(1, preg_match('/RICH_TEXT_FEATURES\s*=\s*\[([^\]]*)\]/', $source, $m));
        $this->assertEqualsCanonicalizing(
            [
                RichTextProfile::BOLD, RichTextProfile::HIGHLIGHT, RichTextProfile::ITALIC, RichTextProfile::STRIKE, RichTextProfile::CODE,
                RichTextProfile::HEADING, RichTextProfile::LIST, RichTextProfile::LINK,
                RichTextProfile::BLOCKQUOTE, RichTextProfile::HORIZONTAL_RULE,
            ],
            $this->quoted($m[1])
        );

        $this->assertSame(1, preg_match('/RICH_TEXT_HEADING_LEVELS\s*=\s*\[([^\]]*)\]/', $source, $m));
        $this->assertSame(
            RichTextProfile::HEADING_LEVELS,
            array_map('intval', array_map('trim', explode(',', $m[1])))
        );
    }
}
