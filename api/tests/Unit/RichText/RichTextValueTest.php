<?php

namespace Taily\Tests\Unit\RichText;

use PHPUnit\Framework\TestCase;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextField;
use Taily\Support\RichText\RichTextRenderer;
use Taily\Support\RichText\RichTextValue;

class RichTextValueTest extends TestCase
{
    public function test_renderings_match_the_renderer(): void
    {
        $doc = RichText::doc(RichText::heading('Titel'), RichText::paragraph('Ein Absatz'));
        $value = new RichTextValue($doc, RichTextField::ContractBody);
        $renderer = new RichTextRenderer;

        $this->assertSame($renderer->toHtml($doc, RichTextField::ContractBody), $value->toHtml());
        $this->assertSame($renderer->toText($doc, RichTextField::ContractBody), $value->toText());
        $this->assertSame($renderer->toMarkdown($doc, RichTextField::ContractBody), $value->toMarkdown());
    }

    public function test_serializes_as_the_plain_document(): void
    {
        $doc = RichText::doc(RichText::paragraph('Hallo'));
        $value = new RichTextValue($doc, RichTextField::AnimalDescription);

        $this->assertSame($doc, $value->toArray());
        $this->assertSame(json_encode($doc), json_encode($value));
    }
}
