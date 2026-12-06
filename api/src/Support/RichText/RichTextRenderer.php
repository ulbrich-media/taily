<?php

namespace Taily\Support\RichText;

use Tiptap\Editor;

/**
 * Renders a stored rich text document for a consumer: HTML for the contract
 * PDF, plain text for Tiervermittlung, Markdown for the public API. Every
 * method sanitizes first, so what is rendered never exceeds the profile's
 * features. The stored document is never changed.
 *
 * @psalm-type Node = array<string, mixed>
 */
final class RichTextRenderer
{
    public function __construct(
        private RichTextSanitizer $sanitizer = new RichTextSanitizer,
    ) {}

    public function toHtml(mixed $value, RichTextProfile $profile): string
    {
        $doc = $this->sanitizer->sanitize($value, $profile);

        if ($doc === null) {
            return '';
        }

        return (new Editor(['extensions' => $profile->extensions(), 'content' => $doc]))->getHTML();
    }

    public function toText(mixed $value, RichTextProfile $profile): string
    {
        return $this->render($value, $profile, new PlainTextWriter);
    }

    public function toMarkdown(mixed $value, RichTextProfile $profile): string
    {
        return $this->render($value, $profile, new MarkdownWriter);
    }

    private function render(mixed $value, RichTextProfile $profile, RichTextWriter $writer): string
    {
        $doc = $this->sanitizer->sanitize($value, $profile);

        return $doc === null ? '' : $this->blocks($doc['content'], $writer, 0);
    }

    /**
     * @param  list<Node>  $blocks
     */
    private function blocks(array $blocks, RichTextWriter $writer, int $depth): string
    {
        $parts = [];

        foreach ($blocks as $block) {
            $part = match ($block['type']) {
                'heading' => $writer->heading((int) $block['attrs']['level'], $this->inline($block['content'], $writer)),
                'bulletList', 'orderedList' => $this->list($block, $writer, $depth),
                'blockquote' => $writer->blockquote($this->blocks($block['content'], $writer, 0)),
                'horizontalRule' => $writer->horizontalRule(),
                default => $writer->paragraph($this->inline($block['content'] ?? [], $writer)),
            };

            if ($part !== '') {
                $parts[] = $part;
            }
        }

        // Blocks inside a list item sit on consecutive lines, top-level ones are separated by a blank line.
        return implode($depth > 0 ? "\n" : "\n\n", $parts);
    }

    /**
     * @param  Node  $list
     */
    private function list(array $list, RichTextWriter $writer, int $depth): string
    {
        $lines = [];

        foreach ($list['content'] as $index => $item) {
            $marker = $list['type'] === 'orderedList' ? ($index + 1).'. ' : '- ';
            $body = $this->blocks($item['content'], $writer, $depth + 1);
            $lines[] = $marker.str_replace("\n", "\n".str_repeat(' ', strlen($marker)), $body);
        }

        return implode("\n", $lines);
    }

    /**
     * @param  list<Node>  $nodes
     */
    private function inline(array $nodes, RichTextWriter $writer): string
    {
        $out = '';

        foreach ($nodes as $node) {
            $out .= $node['type'] === 'hardBreak' ? $writer->hardBreak() : $writer->text($node);
        }

        return $out;
    }
}
