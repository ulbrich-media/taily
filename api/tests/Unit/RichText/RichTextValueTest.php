<?php

namespace Taily\Tests\Unit\RichText;

use PHPUnit\Framework\TestCase;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextProfile;
use Taily\Support\RichText\RichTextRenderer;
use Taily\Support\RichText\RichTextValue;

class RichTextValueTest extends TestCase
{
    public function test_renderings_match_the_renderer(): void
    {
        $doc = RichText::doc(RichText::heading('Titel'), RichText::paragraph('Ein Absatz'));
        $value = new RichTextValue($doc, RichTextProfile::Print);
        $renderer = new RichTextRenderer;

        $this->assertSame($renderer->toHtml($doc, RichTextProfile::Print), $value->toHtml());
        $this->assertSame($renderer->toText($doc, RichTextProfile::Print), $value->toText());
        $this->assertSame($renderer->toMarkdown($doc, RichTextProfile::Print), $value->toMarkdown());
    }

    public function test_serializes_as_the_plain_document(): void
    {
        $doc = RichText::doc(RichText::paragraph('Hallo'));
        $value = new RichTextValue($doc, RichTextProfile::Page);

        $this->assertSame($doc, $value->toArray());
        $this->assertSame(json_encode($doc), json_encode($value));
    }
}
