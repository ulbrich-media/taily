# ADR-019: Rich Text Editing with Tiptap

## Status

Accepted

## Context

Several long-form text fields need basic formatting (#332): contract templates, info texts on applications and the animal description (`publish_description`). Today they are plain `<Textarea>` inputs. The animal description already contains Markdown, but only the consuming website interprets it. Taily itself has no editor and no single format for formatted text.

The requirements are deliberately small:

- Basic formatting only: bold/italic, links, a `highlight` mark (#418; the body text `Mark` on the web, a background highlight in PDFs, dropped in plain text and Markdown), headings, paragraphs (and lists). Later (#402) strikethrough, inline code, block quotes and horizontal rules were added, enabled only for the `embedded` profile (Info Blocks, formerly field group intros) and the `document` profile (legal documents). Code blocks and underline are deliberately left out (underline reads like a link; inline code is enough for literal values). The `print` profile (contract body) stays without the new features until its dompdf rendering is styled and checked, and the `page` profile (animal descriptions) is unchanged.
- The allowed formatting must be configurable per usage, through reusable profiles (e.g. no headings in a short info text).
- The output format per field is not known yet. Contracts are rendered to PDF from HTML via dompdf, the public website consumes Markdown, emails or exports may need plain text, and other formats may follow.
- A well-maintained, simple package that fits the shadcn/Tailwind UI (ADR-003) rather than shipping its own look.

## Decision

Use **Tiptap 3** (ProseMirror-based, headless, MIT) as the rich text editor in the frontend, and **`ueberdosis/tiptap-php`** in the backend.

- **Storage format is Tiptap/ProseMirror JSON.** The structured document is the canonical value of a rich text field. It does not lose information, and every output format is a renderer over the same tree.
- **Outputs are rendered in the backend.** HTML via `tiptap-php` (`getHTML()`), plain text via `getText()`. Markdown and any future format are produced by small renderers that walk the JSON. With the restricted node set this is a few dozen lines per format.
- **Configuration via reusable profiles.** A profile describes where a text is shown, and each field picks one. The backend enum `RichTextProfile` is the source of truth, and the frontend mirrors it in `richTextProfiles` (`RichTextFeatureParityTest` guards both). Current profiles: `page` (standalone page content: bold, highlight, italic, heading, list, link), `document` (long-form documents such as legal documents: the `page` features plus strike, code, blockquote and horizontalRule), `embedded` (text inside a page or form that has its own headings: no heading, but strike, code, blockquote and horizontalRule) and `print` (PDF content rendered by dompdf; same features as `page` today, kept apart so print-only changes such as links in PDFs do not affect web texts). Adding a field means choosing a profile, not adding an enum case or frontend key; a feature added to a profile is offered by every field using it. Limits that belong to one usage (such as `max:2000`) stay on `RichTextRule`, not in the profile. A profile may later also define structure (for example a `compact` profile with a single paragraph where Enter inserts a line break, planned with #323); no structure rule exists yet. Stored documents are independent of profiles, so changing a profile needs no migration.
- **Allowed features via extensions.** A shared `RichTextEditor` component receives the features of a profile and builds the Tiptap extension list from them. The toolbar is built with our shadcn components. Headings carry no marks (no bold, italic or links), enforced by the editor schema via `@tiptap/extension-heading`; the backend does not enforce this, as it only affects appearance. The backend uses the same allowed set when sanitizing with `tiptap-php`, so nodes and marks a profile does not allow are dropped on save, regardless of what the client sends.
- **Markdown support in the editor.** `@tiptap/markdown` is included to import existing Markdown content (the animal description) and, if needed, to paste or export Markdown on the client.

Packages added:

- npm: `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-heading`, `@tiptap/extension-link`, `@tiptap/markdown`
- composer: `ueberdosis/tiptap-php`

## Consequences

### Positive

- One editor and one storage format for all formatted text in Taily.
- New output formats don't require migrating stored data, only a new renderer.
- The headless editor fits the existing shadcn UI instead of adding a second design language.
- Profile restrictions are enforced on both sides (editor features and backend sanitizing).
- Actively maintained: Tiptap releases frequently, and `tiptap-php` is maintained by the same company.

### Negative

- Stored JSON cannot be read or edited directly in the database or by API consumers. They need a rendered format, which the API has to expose explicitly.
- Existing Markdown content (animal descriptions) needs a one-time conversion, and the public API must keep delivering Markdown to the website, now rendered from JSON.
- `tiptap-php` requires `spatie/shiki-php` and `scrivo/highlight.php` for code-block highlighting. We don't use them, but they are installed.
- Tiptap's open-source core is MIT, but some extensions and features (collaboration, AI, some UI templates) are paid. We must stay on the open-source extensions.
- A Markdown renderer has to be written and maintained in-house, because `tiptap-php` doesn't produce Markdown.

## Alternatives Considered

- **Tiptap with Markdown as the storage format**: no new PHP dependency (Laravel already includes `league/commonmark` for HTML output). Rejected because Markdown can't represent some formatting (e.g. underline), and every future format would have to be derived from Markdown instead of a structured tree.
- **Lexical (Meta)**: headless and actively maintained, but still pre-1.0, needs considerably more setup code for basic features, and has no PHP library for its document format.
- **MDXEditor**: built on Lexical and stores Markdown, but ships its own opinionated UI that conflicts with shadcn, and is heavier than needed for basic formatting.
- **Plain textarea with Markdown**: simplest, but not suitable for non-technical users editing contracts and info texts.

## Amendment: profiles can define structure

The accepted decision above stays as written. The exact list of profiles and their features is not repeated here: `RichTextProfile` (backend) and `richTextProfiles` (frontend) are the source of truth, and `RichTextFeatureParityTest` keeps them in sync.

Besides allowed features, a profile can also define **structure** and limits that belong to the kind of text, not to one field:

- `singleBlock()`: the text is a single block. The sanitizer merges multiple blocks into one, with line breaks between them.
- `maxLines()`: a maximum number of lines, enforced in the backend and mirrored in the frontend (parity-tested).

Example: the `letterhead_column` profile, used for the columns of the letterhead footer, allows only bold, highlight, italic and links, is a single block and is limited to a few lines. A new field with the same needs picks this profile, and no new enum case or frontend key is needed.
