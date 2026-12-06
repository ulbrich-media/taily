<?php

namespace Taily\Support\RichText;

/**
 * Plain text for Tiervermittlung: no markup, link addresses kept in brackets.
 *
 * @psalm-import-type Node from RichTextRenderer
 */
final class PlainTextWriter implements RichTextWriter
{
    public function text(array $node): string
    {
        $text = (string) $node['text'];
        $marks = array_column($node['marks'] ?? [], null, 'type');
        $href = $marks['link']['attrs']['href'] ?? null;

        // The address would be lost otherwise.
        return $href !== null && trim($text) !== '' && ! $this->showsAddress($text, $href)
            ? $text.' ('.$href.')'
            : $text;
    }

    /** Whether the visible text already is the link's address. */
    private function showsAddress(string $text, string $href): bool
    {
        if ($text === $href || 'mailto:'.$text === $href) {
            return true;
        }

        // "+49 123 456" shows "tel:+49123456"; only the digits are compared.
        return stripos($href, 'tel:') === 0
            && preg_replace('~\D~', '', $text) === preg_replace('~\D~', '', $href);
    }

    public function hardBreak(): string
    {
        return "\n";
    }

    public function heading(int $level, string $inline): string
    {
        return $inline;
    }

    public function paragraph(string $inline): string
    {
        return $inline;
    }

    public function blockquote(string $body): string
    {
        return $body;
    }

    public function horizontalRule(): string
    {
        return '';
    }
}
