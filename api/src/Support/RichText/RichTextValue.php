<?php

namespace Taily\Support\RichText;

use Illuminate\Contracts\Support\Arrayable;
use JsonSerializable;

/**
 * A sanitized, non-empty Tiptap document of one rich text field, with the
 * renderings consumers need. Serializes as the plain document, so JSON output
 * of models carrying it is unchanged.
 *
 * @implements Arrayable<string, mixed>
 */
final readonly class RichTextValue implements Arrayable, JsonSerializable
{
    /**
     * @param  array<string, mixed>  $document
     */
    public function __construct(
        private array $document,
        private RichTextField $field,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return $this->document;
    }

    /**
     * @return array<string, mixed>
     */
    public function jsonSerialize(): array
    {
        return $this->document;
    }

    public function toHtml(): string
    {
        return (new RichTextRenderer)->toHtml($this->document, $this->field);
    }

    public function toText(): string
    {
        return (new RichTextRenderer)->toText($this->document, $this->field);
    }

    public function toMarkdown(): string
    {
        return (new RichTextRenderer)->toMarkdown($this->document, $this->field);
    }
}
