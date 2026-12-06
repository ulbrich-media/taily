<?php

namespace Taily\Tests\Unit\RichText;

use PHPUnit\Framework\TestCase;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextProfile;
use Taily\Support\RichText\RichTextSanitizer;

class RichTextSanitizerTest extends TestCase
{
    private RichTextSanitizer $sanitizer;

    protected function setUp(): void
    {
        $this->sanitizer = new RichTextSanitizer;
    }

    /**
     * @param  list<array<string, mixed>>  $marks
     * @return array<string, mixed>
     */
    private function marked(string $text, array $marks): array
    {
        return ['type' => 'text', 'text' => $text, 'marks' => $marks];
    }

    public function test_an_allowed_document_is_kept(): void
    {
        $doc = RichText::doc(
            RichText::heading('Titel', 3),
            RichText::paragraph([RichText::text('Fett', ['bold']), RichText::text(' und '), RichText::text('kursiv', ['italic'])]),
            RichText::bulletList(['eins', 'zwei']),
            RichText::orderedList(['a']),
        );

        $this->assertSame($doc, $this->sanitizer->sanitize($doc, RichTextProfile::Page));
    }

    public function test_a_json_string_is_accepted(): void
    {
        $doc = RichText::doc(RichText::paragraph('Hallo'));

        $this->assertSame($doc, $this->sanitizer->sanitize(RichText::encode($doc), RichTextProfile::Embedded));
    }

    public function test_empty_or_invalid_values_give_null(): void
    {
        foreach ([null, '', 'plain', '[]', ['type' => 'paragraph'], RichText::doc(), RichText::doc(RichText::paragraph('  ')), RichText::doc(['type' => 'paragraph'])] as $value) {
            $this->assertNull($this->sanitizer->sanitize($value, RichTextProfile::Page));
        }
    }

    public function test_page_and_print_profiles_sanitize_alike(): void
    {
        $doc = RichText::doc(
            ['type' => 'heading', 'attrs' => ['level' => 1], 'content' => [RichText::text('Titel')]],
            RichText::paragraph([$this->marked('x', [['type' => 'bold'], ['type' => 'strike']])]),
        );

        $this->assertSame(
            $this->sanitizer->sanitize($doc, RichTextProfile::Page),
            $this->sanitizer->sanitize($doc, RichTextProfile::Print)
        );
    }

    public function test_disallowed_marks_are_dropped_per_profile(): void
    {
        $doc = RichText::doc(RichText::paragraph([
            $this->marked('x', [['type' => 'bold'], ['type' => 'underline'], ['type' => 'link', 'attrs' => ['href' => 'https://example.org']]]),
        ]));

        $body = $this->sanitizer->sanitize($doc, RichTextProfile::Print);
        $intro = $this->sanitizer->sanitize($doc, RichTextProfile::Embedded);

        $this->assertSame([['type' => 'bold'], ['type' => 'link', 'attrs' => ['href' => 'https://example.org']]], $body['content'][0]['content'][0]['marks']);
        $this->assertSame([['type' => 'bold'], ['type' => 'link', 'attrs' => ['href' => 'https://example.org']]], $intro['content'][0]['content'][0]['marks']);
    }

    public function test_links_need_an_http_mailto_or_tel_address(): void
    {
        foreach (['javascript:alert(1)', 'data:text/html,x', 'ftp://example.org', '/relative', 'https://', ' JAVASCRIPT:x', 'https://a b'] as $href) {
            $doc = RichText::doc(RichText::paragraph([$this->marked('Link', [['type' => 'link', 'attrs' => ['href' => $href]]])]));
            $clean = $this->sanitizer->sanitize($doc, RichTextProfile::Page);

            $this->assertArrayNotHasKey('marks', $clean['content'][0]['content'][0], $href);
            $this->assertSame('Link', $clean['content'][0]['content'][0]['text']);
        }

        foreach (['http://example.org/a?b=1', 'HTTPS://example.org', 'mailto:team@example.org', 'tel:+49123456'] as $href) {
            $doc = RichText::doc(RichText::paragraph([$this->marked('Link', [['type' => 'link', 'attrs' => ['href' => $href, 'target' => '_self', 'onclick' => 'x']]])]));
            $clean = $this->sanitizer->sanitize($doc, RichTextProfile::Page);

            $this->assertSame([['type' => 'link', 'attrs' => ['href' => $href]]], $clean['content'][0]['content'][0]['marks']);
        }
    }

    public function test_disallowed_nodes_are_unwrapped_to_their_text(): void
    {
        $doc = RichText::doc(
            ['type' => 'blockquote', 'content' => [RichText::paragraph('Zitat')]],
            ['type' => 'codeBlock', 'content' => [RichText::text('code')]],
            ['type' => 'image', 'attrs' => ['src' => 'x.png']],
            ['type' => 'horizontalRule'],
            ['type' => 'script', 'content' => [RichText::text('alert(1)')]],
        );

        $clean = $this->sanitizer->sanitize($doc, RichTextProfile::Page);

        $this->assertSame(
            [RichText::paragraph('Zitat'), RichText::paragraph('code'), RichText::paragraph('alert(1)')],
            $clean['content'],
        );
    }

    public function test_a_heading_the_field_does_not_allow_becomes_a_paragraph(): void
    {
        $doc = RichText::doc(RichText::heading('Titel'), RichText::bulletList(['eins']));

        $clean = $this->sanitizer->sanitize($doc, RichTextProfile::Embedded);

        $this->assertSame([RichText::paragraph('Titel')], [$clean['content'][0]]);
        $this->assertSame('bulletList', $clean['content'][1]['type']);
    }

    public function test_heading_levels_stay_between_two_and_three(): void
    {
        $doc = RichText::doc(RichText::heading('A', 1), RichText::heading('B', 4), RichText::heading('C', 2));

        $levels = array_map(fn (array $node) => $node['attrs']['level'], $this->sanitizer->sanitize($doc, RichTextProfile::Print)['content']);

        $this->assertSame([2, 3, 2], $levels);
    }

    public function test_nested_lists_are_kept_and_items_start_with_a_paragraph(): void
    {
        $doc = RichText::doc([
            'type' => 'bulletList',
            'content' => [
                ['type' => 'listItem', 'content' => [RichText::paragraph('außen'), RichText::bulletList(['innen'])]],
                ['type' => 'listItem', 'content' => [RichText::bulletList(['nur Liste'])]],
                ['type' => 'listItem', 'content' => []],
                RichText::paragraph('lose'),
            ],
        ]);

        $clean = $this->sanitizer->sanitize($doc, RichTextProfile::Page);
        $items = $clean['content'][0]['content'];

        $this->assertCount(3, $items);
        $this->assertSame('bulletList', $items[0]['content'][1]['type']);
        $this->assertSame(['type' => 'paragraph'], $items[1]['content'][0]);
        $this->assertSame('lose', $items[2]['content'][0]['content'][0]['text']);
    }

    /**
     * @return array<string, mixed>
     */
    private function quote(string ...$paragraphs): array
    {
        return ['type' => 'blockquote', 'content' => array_map(RichText::paragraph(...), $paragraphs)];
    }

    public function test_strike_code_quotes_and_rules_are_kept_where_allowed(): void
    {
        $doc = RichText::doc(
            RichText::paragraph([RichText::text('alt', ['strike']), RichText::text(' '), RichText::text('DE12', ['code'])]),
            $this->quote('Zitat'),
            ['type' => 'horizontalRule'],
            RichText::paragraph('Ende'),
        );

        foreach ([RichTextProfile::Embedded, RichTextProfile::Document] as $field) {
            $this->assertSame($doc, $this->sanitizer->sanitize($doc, $field));
        }
    }

    public function test_the_new_features_are_dropped_in_other_fields(): void
    {
        $doc = RichText::doc(
            RichText::paragraph([RichText::text('alt', ['strike']), RichText::text('DE12', ['code'])]),
            $this->quote('Zitat'),
            ['type' => 'horizontalRule'],
            RichText::paragraph('Ende'),
        );
        $expected = RichText::doc(
            RichText::paragraph('altDE12'),
            RichText::paragraph('Zitat'),
            RichText::paragraph('Ende'),
        );

        foreach ([RichTextProfile::Print, RichTextProfile::Page] as $field) {
            $this->assertSame($expected, $this->sanitizer->sanitize($doc, $field));
        }
    }

    public function test_a_nested_quote_is_flattened_and_a_rule_in_a_quote_or_list_is_dropped(): void
    {
        $nested = ['type' => 'blockquote', 'content' => [RichText::paragraph('a'), $this->quote('b'), ['type' => 'horizontalRule']]];
        $list = ['type' => 'bulletList', 'content' => [['type' => 'listItem', 'content' => [RichText::paragraph('x'), ['type' => 'horizontalRule']]]]];

        $this->assertSame(
            RichText::doc($this->quote('a', 'b'), RichText::bulletList(['x'])),
            $this->sanitizer->sanitize(RichText::doc($nested, $list), RichTextProfile::Document)
        );
    }

    public function test_code_excludes_other_marks(): void
    {
        $doc = RichText::doc(RichText::paragraph([RichText::text('x', ['bold', 'code'])]));

        $this->assertSame(
            RichText::doc(RichText::paragraph([RichText::text('x', ['code'])])),
            $this->sanitizer->sanitize($doc, RichTextProfile::Document)
        );
    }

    public function test_a_document_of_only_rules_is_empty(): void
    {
        $this->assertNull($this->sanitizer->sanitize(RichText::doc(['type' => 'horizontalRule']), RichTextProfile::Document));
    }

    public function test_a_single_block_field_merges_paragraphs_into_one_with_hard_breaks(): void
    {
        $doc = RichText::doc(
            RichText::paragraph('Vereinssitz'),
            RichText::paragraph([['type' => 'hardBreak'], RichText::text('Musterstraße 1', ['bold']), ['type' => 'hardBreak']]),
            RichText::heading('Ort'),
            RichText::bulletList(['a', 'b']),
        );

        $clean = $this->sanitizer->sanitize($doc, RichTextProfile::LetterheadColumn);

        $this->assertCount(1, $clean['content']);
        $this->assertSame('paragraph', $clean['content'][0]['type']);
        $this->assertSame(
            ['Vereinssitz', 'hardBreak', 'Musterstraße 1', 'hardBreak', 'Ort', 'hardBreak', 'a', 'hardBreak', 'b'],
            array_map(fn ($node) => $node['text'] ?? $node['type'], $clean['content'][0]['content'])
        );
        $this->assertSame(5, RichTextSanitizer::lineCount($clean));
    }

    public function test_a_single_block_field_keeps_only_bold_italic_and_link(): void
    {
        $doc = RichText::doc(RichText::paragraph([
            RichText::text('a', ['bold', 'italic']),
            ['type' => 'text', 'text' => 'b', 'marks' => [['type' => 'strike']]],
        ]));

        $clean = $this->sanitizer->sanitize($doc, RichTextProfile::LetterheadColumn);

        $this->assertSame([['type' => 'bold'], ['type' => 'italic']], $clean['content'][0]['content'][0]['marks']);
        $this->assertSame('b', $clean['content'][0]['content'][1]['text']);
        $this->assertArrayNotHasKey('marks', $clean['content'][0]['content'][1]);
    }

    public function test_highlight_survives_the_round_trip_alone_and_with_bold_and_link(): void
    {
        $link = ['type' => 'link', 'attrs' => ['href' => 'https://example.org']];
        $doc = RichText::doc(RichText::paragraph([
            RichText::text('nur', ['highlight']),
            RichText::text(' '),
            $this->marked('fett', [['type' => 'bold'], ['type' => 'highlight']]),
            RichText::text(' '),
            $this->marked('link', [$link, ['type' => 'highlight']]),
        ]));

        foreach (RichTextProfile::cases() as $profile) {
            $clean = $this->sanitizer->sanitize($doc, $profile);
            $nodes = $clean['content'][0]['content'];
            $types = fn (array $node) => array_column($node['marks'] ?? [], 'type');

            $this->assertContains('highlight', $types($nodes[0]), $profile->name);
            $this->assertContains('highlight', $types($nodes[2]), $profile->name);
            $this->assertContains('bold', $types($nodes[2]), $profile->name);
            $this->assertContains('highlight', $types($nodes[4]), $profile->name);
            $this->assertContains('link', $types($nodes[4]), $profile->name);
        }
    }

    public function test_the_line_count_is_hard_breaks_plus_one(): void
    {
        $this->assertSame(0, RichTextSanitizer::lineCount(null));

        $lines = [];
        foreach (range(1, 7) as $i) {
            $lines[] = RichText::paragraph("Zeile $i");
        }

        $clean = $this->sanitizer->sanitize(RichText::doc(...$lines), RichTextProfile::LetterheadColumn);

        $this->assertSame(7, RichTextSanitizer::lineCount($clean));
        $this->assertSame(RichTextProfile::LETTERHEAD_MAX_LINES, 6);
    }

    public function test_neighbouring_text_with_the_same_marks_is_merged(): void
    {
        $doc = RichText::doc(RichText::paragraph([RichText::text('a'), RichText::text('b'), ['type' => 'hardBreak'], ['type' => 'hardBreak']]));

        $this->assertSame(RichText::doc(RichText::paragraph('ab')), $this->sanitizer->sanitize($doc, RichTextProfile::Embedded));
    }
}
