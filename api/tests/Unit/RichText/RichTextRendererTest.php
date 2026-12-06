<?php

namespace Taily\Tests\Unit\RichText;

use PHPUnit\Framework\TestCase;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextProfile;
use Taily\Support\RichText\RichTextRenderer;

class RichTextRendererTest extends TestCase
{
    private RichTextRenderer $renderer;

    protected function setUp(): void
    {
        $this->renderer = new RichTextRenderer;
    }

    /**
     * @return array<string, mixed>
     */
    private function sample(): array
    {
        return RichText::doc(
            RichText::heading('Über uns', 2),
            RichText::paragraph([
                RichText::text('Das ist '),
                RichText::text('fett', ['bold']),
                RichText::text(' und '),
                RichText::text('kursiv', ['italic']),
                ['type' => 'hardBreak'],
                RichText::text('Zeile zwei & mehr'),
            ]),
            RichText::bulletList(['eins', 'zwei']),
            RichText::orderedList(['a', 'b']),
        );
    }

    public function test_html(): void
    {
        $html = $this->renderer->toHtml($this->sample(), RichTextProfile::Page);

        $this->assertSame(
            '<h2>Über uns</h2><p>Das ist <strong>fett</strong> und <em>kursiv</em><br>Zeile zwei &amp; mehr</p>'
            .'<ul><li><p>eins</p></li><li><p>zwei</p></li></ul><ol><li><p>a</p></li><li><p>b</p></li></ol>',
            $html,
        );
    }

    public function test_html_escapes_text_and_renders_links_safely(): void
    {
        $doc = RichText::doc(RichText::paragraph([
            RichText::text('<script>alert(1)</script>'),
            ['type' => 'text', 'text' => 'Link', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://example.org/?a=1&b=2']]]],
            ['type' => 'text', 'text' => 'Böse', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'javascript:alert(1)']]]],
        ]));

        $html = $this->renderer->toHtml($doc, RichTextProfile::Embedded);

        $this->assertStringNotContainsString('<script>', $html);
        $this->assertStringContainsString('&lt;script&gt;', $html);
        $this->assertStringContainsString('href="https://example.org/?a=1&amp;b=2"', $html);
        $this->assertStringContainsString('rel="noopener noreferrer nofollow"', $html);
        $this->assertStringNotContainsString('javascript:', $html);
    }

    public function test_html_follows_the_fields_features(): void
    {
        $doc = RichText::doc(RichText::paragraph([
            ['type' => 'text', 'text' => 'Link', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://example.org']]]],
        ]), RichText::heading('Titel'));

        $body = $this->renderer->toHtml($doc, RichTextProfile::Print);
        $this->assertStringContainsString('<a ', $body);
        $this->assertStringEndsWith('<h2>Titel</h2>', $body);

        $intro = $this->renderer->toHtml($doc, RichTextProfile::Embedded);
        $this->assertStringContainsString('<a ', $intro);
        $this->assertStringEndsWith('<p>Titel</p>', $intro);
    }

    public function test_highlight_is_a_mark_in_html_and_dropped_in_text_and_markdown(): void
    {
        $doc = RichText::doc(RichText::paragraph([
            ['type' => 'text', 'text' => 'wichtig', 'marks' => [['type' => 'highlight'], ['type' => 'bold']]],
        ]));

        $html = $this->renderer->toHtml($doc, RichTextProfile::Print);
        $this->assertStringContainsString('<mark>', $html);
        $this->assertStringContainsString('wichtig', $html);
        $this->assertStringContainsString('<mark>', $this->renderer->toHtml($doc, RichTextProfile::LetterheadColumn));

        $this->assertSame('wichtig', trim($this->renderer->toText($doc, RichTextProfile::Print)));
        $this->assertSame('**wichtig**', trim($this->renderer->toMarkdown($doc, RichTextProfile::Print)));
    }

    public function test_text(): void
    {
        $this->assertSame(
            "Über uns\n\nDas ist fett und kursiv\nZeile zwei & mehr\n\n- eins\n- zwei\n\n1. a\n2. b",
            $this->renderer->toText($this->sample(), RichTextProfile::Page),
        );
    }

    public function test_text_keeps_the_address_of_a_link(): void
    {
        $doc = RichText::doc(RichText::paragraph([
            ['type' => 'text', 'text' => 'Mehr', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://example.org']]]],
            RichText::text(' '),
            ['type' => 'text', 'text' => 'https://example.org', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://example.org']]]],
        ]));

        $this->assertSame('Mehr (https://example.org) https://example.org', $this->renderer->toText($doc, RichTextProfile::Page));
    }

    public function test_text_of_a_phone_link_shows_the_number_once(): void
    {
        $doc = RichText::doc(RichText::paragraph([
            ['type' => 'text', 'text' => '+49 123 456', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'tel:+49123456']]]],
            RichText::text(' '),
            ['type' => 'text', 'text' => 'Anrufen', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'tel:+49123456']]]],
        ]));

        $this->assertSame('+49 123 456 Anrufen (tel:+49123456)', $this->renderer->toText($doc, RichTextProfile::Page));
    }

    public function test_text_of_nested_lists_is_indented(): void
    {
        $doc = RichText::doc([
            'type' => 'orderedList',
            'content' => [
                ['type' => 'listItem', 'content' => [RichText::paragraph('außen'), RichText::bulletList(['innen'])]],
            ],
        ]);

        $this->assertSame("1. außen\n   - innen", $this->renderer->toText($doc, RichTextProfile::Page));
    }

    public function test_markdown(): void
    {
        $this->assertSame(
            "## Über uns\n\nDas ist **fett** und *kursiv*\\\nZeile zwei & mehr\n\n- eins\n- zwei\n\n1. a\n2. b",
            $this->renderer->toMarkdown($this->sample(), RichTextProfile::Page),
        );
    }

    public function test_markdown_links_and_emphasis_edges(): void
    {
        $doc = RichText::doc(RichText::paragraph([
            ['type' => 'text', 'text' => 'Mehr ', 'marks' => [['type' => 'bold'], ['type' => 'link', 'attrs' => ['href' => 'https://example.org/a_(b)']]]],
            RichText::text('Info'),
        ]));

        // The space stays outside the emphasis, the parentheses of the address are encoded.
        $this->assertSame('[**Mehr**](https://example.org/a_%28b%29) Info', $this->renderer->toMarkdown($doc, RichTextProfile::Page));
    }

    public function test_markdown_escapes_special_characters(): void
    {
        $doc = RichText::doc(
            RichText::paragraph('*Stern* _unter_ [eckig] <tag> `code` \\ rück'),
            RichText::paragraph('# keine Überschrift'),
            RichText::paragraph('- kein Punkt'),
            RichText::paragraph('1. keine Liste'),
            RichText::paragraph('---'),
        );

        $this->assertSame(
            "\\*Stern\\* \\_unter\\_ \\[eckig\\] \\<tag\\> \\`code\\` \\\\ rück\n\n\\# keine Überschrift\n\n\\- kein Punkt\n\n1\\. keine Liste\n\n\\---",
            $this->renderer->toMarkdown($doc, RichTextProfile::Page),
        );
    }

    private function extended(): array
    {
        return RichText::doc(
            RichText::paragraph([RichText::text('alt', ['strike']), RichText::text(' '), RichText::text('a`b', ['code'])]),
            ['type' => 'blockquote', 'content' => [RichText::paragraph('Zitat'), RichText::paragraph('Zwei')]],
            ['type' => 'horizontalRule'],
            RichText::paragraph('Ende ~'),
        );
    }

    public function test_html_of_the_new_marks_and_nodes(): void
    {
        $this->assertSame(
            '<p><s>alt</s> <code>a`b</code></p><blockquote><p>Zitat</p><p>Zwei</p></blockquote><hr><p>Ende ~</p>',
            $this->renderer->toHtml($this->extended(), RichTextProfile::Document),
        );
    }

    public function test_text_of_the_new_marks_and_nodes(): void
    {
        $this->assertSame("alt a`b\n\nZitat\n\nZwei\n\nEnde ~", $this->renderer->toText($this->extended(), RichTextProfile::Document));
    }

    public function test_markdown_of_the_new_marks_and_nodes(): void
    {
        $this->assertSame(
            "~~alt~~ ``a`b``\n\n> Zitat\n>\n> Zwei\n\n---\n\nEnde \\~",
            $this->renderer->toMarkdown($this->extended(), RichTextProfile::Document),
        );
    }

    public function test_empty_values_render_as_empty_strings(): void
    {
        foreach ([null, '', RichText::doc()] as $value) {
            $this->assertSame('', $this->renderer->toHtml($value, RichTextProfile::Embedded));
            $this->assertSame('', $this->renderer->toText($value, RichTextProfile::Embedded));
            $this->assertSame('', $this->renderer->toMarkdown($value, RichTextProfile::Embedded));
        }
    }
}
