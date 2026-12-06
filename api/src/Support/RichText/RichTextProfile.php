<?php

namespace Taily\Support\RichText;

use Tiptap\Core\Extension;
use Tiptap\Marks\Bold;
use Tiptap\Marks\Code;
use Tiptap\Marks\Highlight;
use Tiptap\Marks\Italic;
use Tiptap\Marks\Link;
use Tiptap\Marks\Strike;
use Tiptap\Nodes\Blockquote;
use Tiptap\Nodes\BulletList;
use Tiptap\Nodes\Document;
use Tiptap\Nodes\HardBreak;
use Tiptap\Nodes\Heading;
use Tiptap\Nodes\HorizontalRule;
use Tiptap\Nodes\ListItem;
use Tiptap\Nodes\OrderedList;
use Tiptap\Nodes\Paragraph;
use Tiptap\Nodes\Text;

/**
 * The reusable profiles of rich text, named after where the text is shown.
 * A field picks one profile; limits that belong to one usage (such as a
 * maximum length) stay on the RichTextRule. This is the single source of
 * truth for the allowed feature sets; the frontend mirrors it in
 * `richTextProfiles` and RichTextFeatureParityTest guards both.
 */
enum RichTextProfile: string
{
    /** Standalone page content on the web, such as animal descriptions. */
    case Page = 'page';

    /** Long-form documents on the web with extended formatting (strikethrough, inline code, quotes, rules), such as legal documents. */
    case Document = 'document';

    /** Text inside a page or form that has its own headings, such as an Info Block in the Case File fields. */
    case Embedded = 'embedded';

    /** Content rendered to PDF, such as the contract body. */
    case Print = 'print';

    /** One column of the letterhead footer: a single block, at most LETTERHEAD_MAX_LINES lines. */
    case LetterheadColumn = 'letterhead_column';

    public const BOLD = 'bold';

    public const ITALIC = 'italic';

    /** A stronger emphasis than bold; shown as the body text mark. */
    public const HIGHLIGHT = 'highlight';

    public const HEADING = 'heading';

    public const LIST = 'list';

    public const LINK = 'link';

    public const STRIKE = 'strike';

    /** Inline code only; there are no code blocks. */
    public const CODE = 'code';

    public const BLOCKQUOTE = 'blockquote';

    public const HORIZONTAL_RULE = 'horizontalRule';

    /**
     * The most lines a letterhead column may have (hard breaks + 1). The
     * frontend mirrors it as `LETTERHEAD_MAX_LINES`; RichTextFeatureParityTest
     * guards both.
     */
    public const LETTERHEAD_MAX_LINES = 6;

    /**
     * Headings are limited to these levels.
     */
    public const HEADING_LEVELS = [2, 3];

    /**
     * @return list<string>
     */
    public function features(): array
    {
        return match ($this) {
            self::Page, self::Print => [self::BOLD, self::HIGHLIGHT, self::ITALIC, self::HEADING, self::LIST, self::LINK],
            self::Embedded => [self::BOLD, self::HIGHLIGHT, self::ITALIC, self::STRIKE, self::CODE, self::LIST, self::LINK, self::BLOCKQUOTE, self::HORIZONTAL_RULE],
            self::Document => [self::BOLD, self::HIGHLIGHT, self::ITALIC, self::STRIKE, self::CODE, self::HEADING, self::LIST, self::LINK, self::BLOCKQUOTE, self::HORIZONTAL_RULE],
            self::LetterheadColumn => [self::BOLD, self::HIGHLIGHT, self::ITALIC, self::LINK],
        };
    }

    /**
     * Whether the field is one paragraph: the sanitizer merges all blocks
     * into one, separated by hard breaks.
     */
    public function singleBlock(): bool
    {
        return $this === self::LetterheadColumn;
    }

    /**
     * The line limit of the field, or null when it has none.
     */
    public function maxLines(): ?int
    {
        return $this === self::LetterheadColumn ? self::LETTERHEAD_MAX_LINES : null;
    }

    public function allows(string $feature): bool
    {
        return in_array($feature, $this->features(), true);
    }

    /**
     * The Tiptap extensions for this profile: the one place that decides what
     * HTML output is produced for it and what is parsed back. Headings accept
     * every level; the sanitizer moves them into HEADING_LEVELS.
     *
     * @param  bool  $withHeadings  load headings even when the profile has none, so the sanitizer can turn them into paragraphs
     * @return list<Extension>
     */
    public function extensions(bool $withHeadings = false): array
    {
        $features = $this->features();

        if ($withHeadings) {
            $features[] = self::HEADING;
        }

        return self::extensionsFor($features);
    }

    /**
     * Every extension of every profile. Used to parse legacy HTML before the
     * sanitizer cuts the result down to a profile.
     *
     * @return list<Extension>
     */
    public static function allExtensions(): array
    {
        return self::extensionsFor([self::BOLD, self::HIGHLIGHT, self::ITALIC, self::STRIKE, self::CODE, self::HEADING, self::LIST, self::LINK, self::BLOCKQUOTE, self::HORIZONTAL_RULE]);
    }

    /**
     * @param  list<string>  $features
     * @return list<Extension>
     */
    private static function extensionsFor(array $features): array
    {
        $extensions = [new Document, new Paragraph, new Text, new HardBreak];

        if (in_array(self::BOLD, $features, true)) {
            $extensions[] = new Bold;
        }

        if (in_array(self::HIGHLIGHT, $features, true)) {
            $extensions[] = new Highlight;
        }

        if (in_array(self::ITALIC, $features, true)) {
            $extensions[] = new Italic;
        }

        if (in_array(self::STRIKE, $features, true)) {
            $extensions[] = new Strike;
        }

        if (in_array(self::CODE, $features, true)) {
            $extensions[] = new Code;
        }

        if (in_array(self::BLOCKQUOTE, $features, true)) {
            $extensions[] = new Blockquote;
        }

        if (in_array(self::HORIZONTAL_RULE, $features, true)) {
            $extensions[] = new HorizontalRule;
        }

        if (in_array(self::HEADING, $features, true)) {
            $extensions[] = new Heading(['levels' => [1, 2, 3, 4, 5, 6]]);
        }

        if (in_array(self::LIST, $features, true)) {
            array_push($extensions, new BulletList, new OrderedList, new ListItem);
        }

        if (in_array(self::LINK, $features, true)) {
            $extensions[] = new Link([
                'allowedProtocols' => ['http', 'https', 'mailto', 'tel'],
                'isAllowedUri' => RichTextSanitizer::isAllowedHref(...),
            ]);
        }

        return $extensions;
    }
}
