<?php

namespace Taily\Tests\Unit\RichText;

use Database\Seeders\Support\SeedRichText;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextProfile;
use Taily\Support\RichText\RichTextSanitizer;

class SeedRichTextTest extends TestCase
{
    public function test_the_builders_make_links_quotes_and_rules(): void
    {
        $link = RichText::link('Text', 'https://example.org', ['bold']);

        $this->assertSame(
            [['type' => 'bold'], ['type' => 'link', 'attrs' => ['href' => 'https://example.org']]],
            $link['marks']
        );
        $this->assertSame(
            ['type' => 'blockquote', 'content' => [RichText::paragraph('Zitat')]],
            RichText::blockquote(RichText::paragraph('Zitat'))
        );
        $this->assertSame(['type' => 'horizontalRule'], RichText::horizontalRule());
    }

    /**
     * @return array<string, array{RichTextProfile, array<string, mixed>}>
     */
    public static function showcases(): array
    {
        return [
            'page' => [RichTextProfile::Page, SeedRichText::page()],
            'print' => [RichTextProfile::Print, SeedRichText::print()],
            'embedded' => [RichTextProfile::Embedded, SeedRichText::embedded()],
            'document' => [RichTextProfile::Document, SeedRichText::document('Test')],
            'letterhead column' => [RichTextProfile::LetterheadColumn, SeedRichText::letterheadColumn()],
        ];
    }

    /**
     * @param  array<string, mixed>  $document
     */
    #[DataProvider('showcases')]
    public function test_a_showcase_uses_every_feature_of_its_profile(RichTextProfile $profile, array $document): void
    {
        $used = self::featuresUsed($document);

        foreach ($profile->features() as $feature) {
            $this->assertContains($feature, $used, "{$profile->value} showcase lacks $feature");
        }
    }

    /**
     * @param  array<string, mixed>  $document
     */
    #[DataProvider('showcases')]
    public function test_the_sanitizer_keeps_a_showcase_unchanged(RichTextProfile $profile, array $document): void
    {
        $sanitized = (new RichTextSanitizer)->sanitize($document, $profile);

        $this->assertSame(RichText::encode($document), RichText::encode($sanitized));
    }

    /**
     * @param  array<string, mixed>  $node
     * @return list<string>
     */
    private static function featuresUsed(array $node): array
    {
        $map = [
            'heading' => RichTextProfile::HEADING,
            'bulletList' => RichTextProfile::LIST,
            'orderedList' => RichTextProfile::LIST,
            'blockquote' => RichTextProfile::BLOCKQUOTE,
            'horizontalRule' => RichTextProfile::HORIZONTAL_RULE,
        ];

        $used = isset($map[$node['type'] ?? '']) ? [$map[$node['type']]] : [];

        foreach ($node['marks'] ?? [] as $mark) {
            $used[] = $mark['type'];
        }

        foreach ($node['content'] ?? [] as $child) {
            $used = [...$used, ...self::featuresUsed($child)];
        }

        return array_values(array_unique($used));
    }
}
