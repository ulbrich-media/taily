<?php

namespace Taily\Support\RichText;

use Illuminate\Contracts\Support\Arrayable;
use JsonSerializable;

/**
 * A sanitized, non-empty Tiptap document of one rich text profile, with the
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
        private RichTextProfile $profile,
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
        return (new RichTextRenderer)->toHtml($this->document, $this->profile);
    }

    public function toText(): string
    {
        return (new RichTextRenderer)->toText($this->document, $this->profile);
    }

    public function toMarkdown(): string
    {
        return (new RichTextRenderer)->toMarkdown($this->document, $this->profile);
    }
}
