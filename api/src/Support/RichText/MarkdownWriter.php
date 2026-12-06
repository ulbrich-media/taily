<?php

namespace Taily\Support\RichText;

/**
 * Markdown for the public API. The text of the document is literal, so
 * anything Markdown would read as syntax is backslash-escaped, and only the
 * marks of the document (bold, italic, strike, code, link) produce Markdown
 * syntax; quotes get a `> ` prefix per line and a rule is `---`.
 *
 * Inline escaping (`text()`):
 *  - `\ ` * _ ~ [ ] < >` get a backslash (text inside inline code is not
 *    escaped, its fence is longer than any backtick run in it);
 *  - `&` gets a backslash only when it starts an entity (`&amp;`, `&#35;`),
 *    a lone `&` stays as it is;
 *  - emphasis cannot open or close next to whitespace in Markdown, so
 *    leading and trailing whitespace is moved outside the `*`/`**`/link;
 *  - link addresses have `(` and `)` percent-encoded so they cannot end the
 *    link early.
 *
 * Block-level escaping (`paragraph()`): a line that would read as a heading
 * (`#`), a bullet (`-`, `+`) or an ordered list item (`1.`, `1)`) has its
 * marker escaped. The same escaping applies to every line after a hard break.
 *
 * @psalm-import-type Node from RichTextRenderer
 */
final class MarkdownWriter implements RichTextWriter
{
    public function text(array $node): string
    {
        $text = (string) $node['text'];
        $marks = array_column($node['marks'] ?? [], null, 'type');

        if (isset($marks['code'])) {
            // Code is literal: nothing inside is escaped, the fence is longer than any backtick run.
            preg_match('/^(\s*)(.*?)(\s*)$/su', $text, $parts);

            if (($parts[2] ?? '') === '') {
                return $text;
            }

            $core = $this->code($parts[2]);

            if (isset($marks['strike'])) {
                $core = '~~'.$core.'~~';
            }

            return $parts[1].$this->link($core, $marks).$parts[3];
        }

        // Characters with a meaning inside a line.
        $text = (string) preg_replace('/([\\\\`*_~\[\]<>])/', '\\\\$1', $text);
        // Only an entity (`&amp;`, `&#35;`) is special, a plain ampersand is not.
        $text = (string) preg_replace('/&(?=#?\w+;)/', '\\\\&', $text);

        if ($marks === []) {
            return $text;
        }

        // Emphasis cannot start or end on whitespace: split into
        // leading whitespace, core and trailing whitespace.
        preg_match('/^(\s*)(.*?)(\s*)$/su', $text, $parts);

        if (($parts[2] ?? '') === '') {
            return $text;
        }

        $core = $parts[2];

        if (isset($marks['bold'], $marks['italic'])) {
            $core = '***'.$core.'***';
        } elseif (isset($marks['bold'])) {
            $core = '**'.$core.'**';
        } elseif (isset($marks['italic'])) {
            $core = '*'.$core.'*';
        }

        if (isset($marks['strike'])) {
            $core = '~~'.$core.'~~';
        }

        return $parts[1].$this->link($core, $marks).$parts[3];
    }

    /**
     * @param  array<array-key, mixed>  $marks
     */
    private function link(string $core, array $marks): string
    {
        if (! isset($marks['link'])) {
            return $core;
        }

        return '['.$core.']('.strtr((string) $marks['link']['attrs']['href'], ['(' => '%28', ')' => '%29']).')';
    }

    private function code(string $text): string
    {
        $longest = 0;

        if (preg_match_all('/`+/', $text, $runs) > 0) {
            $longest = max(array_map('strlen', $runs[0]));
        }

        $fence = str_repeat('`', $longest + 1);
        // A backtick at the edge would merge with the fence.
        $pad = str_starts_with($text, '`') || str_ends_with($text, '`') ? ' ' : '';

        return $fence.$pad.$text.$pad.$fence;
    }

    public function blockquote(string $body): string
    {
        return implode("\n", array_map(
            static fn (string $line): string => $line === '' ? '>' : '> '.$line,
            explode("\n", $body),
        ));
    }

    public function horizontalRule(): string
    {
        return '---';
    }

    public function hardBreak(): string
    {
        return "\\\n";
    }

    public function heading(int $level, string $inline): string
    {
        return str_repeat('#', $level).' '.$inline;
    }

    public function paragraph(string $inline): string
    {
        // Text that looks like block syntax at the start of a line.
        // 1-6 `#` followed by a space or the end of the line: an ATX heading.
        $inline = (string) preg_replace('/^(\h*)(#{1,6})(?=\h|$)/m', '$1\\\\$2', $inline);
        // `-` or `+` followed by a space, another `-` (`---` rule) or the end: a bullet or rule.
        $inline = (string) preg_replace('/^(\h*)([-+])(?=[\h-]|$)/m', '$1\\\\$2', $inline);

        // Digits followed by `.` or `)` and a space or the end: an ordered list item.
        return (string) preg_replace('/^(\h*\d+)([.)])(?=\h|$)/m', '$1\\\\$2', $inline);
    }
}
