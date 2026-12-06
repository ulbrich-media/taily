{{--
    The frame every contract document shares: page geometry, the header and
    footer bands, and the base typography and table styling. A document
    supplies nothing but its own name and content:

        @extends('taily::contracts.layout')
        @section('title', 'Schutzvertrag')
        @push('styles') ...only this document needs... @endpush
        @section('content') ...the document itself... @endsection

    The title is rendered in three places at once — the PDF's <title>, the
    header band's right-hand corner, and the document's opening <h1> — so a
    document names itself once.

    The letterhead (logo, organisation name and the footer columns) is not
    written here: admins set it on the letterhead settings page, a view
    composer in TailyServiceProvider passes it in as $letterhead (see
    Taily\Support\Letterhead), and every document rendered through the
    layout picks it up, the contract body and the signature appendix
    included. With nothing configured the header and footer stay empty.
    Overriding this file by placing a copy at
    resources/views/vendor/taily/contracts/layout.blade.php (see ADR-013)
    remains possible for changes to the frame itself, but is no longer the
    way to brand the documents.
--}}
@use('Taily\Support\ContractFonts')
<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="utf-8">
    <title>@yield('title')</title>
    <style>
        /* The application's own typefaces (see frontend/src/index.css):
           Fraunces for headings, Public Sans for everything else. The
           frontend loads them as variable .woff2 from npm, which dompdf can
           read neither of — it takes TrueType from a local path only — so
           static instances of the same families ship in resources/fonts.

           Every weight and style has to be registered explicitly: dompdf
           picks the registered face that matches and never synthesises a
           bold or an italic it has no file for. Keep a stock fallback on
           every font-family below, so a document still renders if a face
           fails to load. */
        @font-face {
            font-family: 'Public Sans';
            font-weight: normal;
            font-style: normal;
            src: url("{{ ContractFonts::path('PublicSans-Regular.ttf') }}") format('truetype');
        }
        @font-face {
            font-family: 'Public Sans';
            font-weight: bold;
            font-style: normal;
            src: url("{{ ContractFonts::path('PublicSans-Bold.ttf') }}") format('truetype');
        }
        @font-face {
            font-family: 'Public Sans';
            font-weight: normal;
            font-style: italic;
            src: url("{{ ContractFonts::path('PublicSans-Italic.ttf') }}") format('truetype');
        }
        @font-face {
            font-family: 'Fraunces';
            font-weight: normal;
            font-style: normal;
            src: url("{{ ContractFonts::path('Fraunces9pt-Regular.ttf') }}") format('truetype');
        }
        @font-face {
            /* The semibold instance carries the bold slot: at heading sizes
               this document works in, Fraunces' actual Bold prints heavy. */
            font-family: 'Fraunces';
            font-weight: bold;
            font-style: normal;
            src: url("{{ ContractFonts::path('Fraunces9pt-SemiBold.ttf') }}") format('truetype');
        }
        @font-face {
            font-family: 'Fraunces';
            font-weight: normal;
            font-style: italic;
            src: url("{{ ContractFonts::path('Fraunces9pt-Italic.ttf') }}") format('truetype');
        }
        @page {
            /* Deep enough top and bottom margins for the fixed header and
               footer bands to sit inside them with ~5mm of clearance to the
               sheet edge, which is more than any common printer trims. The
               bottom margin is sized for the footer band, which is fixed at
               the height of six lines (see `.page-footer`). */
            margin: 80px 40px 108px;
        }
        body {
            font-family: 'Public Sans', Helvetica, Arial, sans-serif;
            font-size: 12px;
            color: #1d1d16;
            margin: 0;
        }
        h1 {
            font-family: 'Fraunces', Georgia, serif;
            font-weight: bold;
            font-size: 28px;
            margin: 0 0 8px;
        }
        h2 {
            font-weight: bold;
            font-size: 16px;
            margin-top: 16px;
            margin-bottom: 6px;
            border-bottom: 1px solid #e8e8e3;
            padding-bottom: 4px;
        }
        p {
            /* Print spacing, not the browser default's 1em above and below:
               a contract is a dense document and both families set wider
               than the core font this was first drawn in. */
            margin: 0 0 10px 0;
            line-height: 1.3;
        }
        /* The rich text highlight: a classic background mark. Set explicitly,
           as dompdf's default for mark is not the look wanted here. */
        mark {
            background-color: #fff3a3;
            color: #1d1d16;
        }
        .muted {
            color: #555;
        }
        .break {
            word-wrap: break-word;
        }
        /* Tables come in kinds, and every rule below hangs off the kind's
           own class — never off `table` or `td` alone. Tables nest here (the
           animal table sits inside the layout table that reserves the
           photo's column), and a bare `table td` rule would reach straight
           through the outer table into the inner one, which is why each kind
           has to leave the others alone rather than undo what they set.

           For the same reason no rule below uses a descendant selector on
           `td`: cells that need styling carry a class of their own. */

        /* Key and value, one pair per row. */
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }
        /* One record per row, under a heading row naming the columns. */
        .list-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }
        .data-table td,
        .list-table td {
            padding: 4px 8px;
            border-top: 1px solid #e8e8e3;
            vertical-align: top;
            /* Both families carry more built-in leading than the core font
               this document used to be set in, which on a dense table adds
               up to a page. Stating the line height keeps rows compact. */
            line-height: 1.3;
        }
        /* The rules separate rows from each other and nothing more: the
           first row carries no line above it and the last none below, so a
           table reads as part of the page instead of a box drawn on it. */
        .data-table tr:first-child td,
        .list-table tr:first-child td {
            border-top: 0;
        }
        /* `label` is the key cell of a key/value table and claims the width
           that shape needs; `head` names a column in a list table and has to
           keep sizing itself from its content. Both look the same. */
        .data-table td.label,
        .list-table td.head {
            font-weight: bold;
            background: #f4f4f0;
        }
        .data-table td.label {
            width: 220px;
        }
        td.nowrap {
            white-space: nowrap;
        }
        td .sub {
            font-size: 10px;
            color: #555;
        }

        /* Tiny border radius for the colored cells */
        .data-table tr:first-child td.label:first-child {
            border-top-left-radius: 4px;
        }
        .data-table tr:last-child td.label:first-child {
            border-bottom-left-radius: 4px;
        }
        .list-table tr:first-child td.head:first-child {
            border-top-left-radius: 4px;
        }
        .list-table tr:first-child td.head:last-child {
            border-top-right-radius: 4px;
        }

        /* Scaffolding: columns to lay content out side by side, with no
           lines, padding or background of its own. */
        .layout-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }
        td.layout-main,
        td.layout-aside {
            padding: 0;
            vertical-align: top;
        }
        /* dompdf positions fixed boxes against the page's content area, not
           the sheet, so top/bottom 0 would drop the band into the flow's
           first line. The negative offsets lift each band into the @page
           margin it is supposed to live in; left/right 0 already sit on the
           content edges, which is why neither band carries a side padding. */
        .page-header {
            position: fixed;
            top: -56px;
            left: 0;
            right: 0;
            height: 34px;
            padding-bottom: 8px;
            border-bottom: 1px solid #e8e8e3;
        }
        .page-header .brand {
            font-size: 14px;
            font-weight: bold;
            line-height: 14px;
        }
        .page-header .brand-text {
            display: inline-block;
            vertical-align: middle;
        }
        .page-header .brand-subtitle {
            font-size: 9px;
            line-height: 11px;
            color: #7c7c67;
        }
        .page-header .brand-logo {
            max-height: 28px;
            vertical-align: middle;
            margin-right: 8px;
        }
        /* The page number is stamped below the title by
           ContractPdfService::stampPageNumbers(), in the header's right-hand
           corner; the band is tall enough for the logo and for that line. */
        .page-header .doc-title {
            float: right;
            padding-top: 3px;
            font-size: 11px;
            line-height: 11px;
        }
        /* The band is as high as six lines of the footer's type, so every
           column fits whatever the letterhead says. dompdf multiplies
           line-height by the font's own height, not by its size, and Public
           Sans is ~1.29em tall: at a line height of 1 a 9px line takes
           ~11.6px, six of them 70px of the 72px band. A larger line height
           needs a taller band (1.3 took ~15px a line and cut off the sixth).

           The band is lifted into the bottom @page margin by the negative
           offset: its top edge ends up a few pixels below the content area,
           its bottom edge ~5mm above the sheet's. Change the height and the
           @page margin and this offset have to change together. */
        .page-footer {
            position: fixed;
            bottom: -90px;
            left: 0;
            right: 0;
            height: 72px;
            padding-top: 8px;
            overflow: hidden;
            border-top: 1px solid #e8e8e3;
            color: #7c7c67;
            font-size: 9px;
            line-height: 1;
        }
        /* Full width, three equal slots. The content of every column stays
           left aligned; it is the column itself (a shrink-wrapped block)
           that sits at the left, in the centre and at the right edge. */
        .page-footer table.footer-columns {
            width: 100%;
            table-layout: fixed;
            border-collapse: collapse;
        }
        .page-footer td.footer-column {
            width: 33.33%;
            padding: 0;
            vertical-align: top;
            text-align: left;
        }
        .page-footer div.footer-column-content {
            display: inline-block;
            text-align: left;
        }
        .page-footer td.footer-column-2 {
            text-align: center;
        }
        .page-footer td.footer-column-3 {
            text-align: right;
        }
        .page-footer p {
            margin: 0;
            line-height: 1;
        }
        /* No underline: dompdf draws it from the bottom of the font box, not
           the baseline, so it hangs well below the text (see
           Dompdf\Renderer\Text). The links stay clickable in the PDF. */
        .page-footer a {
            color: inherit;
            text-decoration: none;
        }
        @stack('styles')
    </style>
</head>
<body>
    <div class="page-header">
        {{-- The logo is a local path; dompdf reads no remote files. --}}
        @if (! empty($letterhead['logoSrc']))
            <img class="brand-logo" src="{{ $letterhead['logoSrc'] }}" alt="">
        @endif
        @if (($letterhead['name'] ?? '') !== '' || ($letterhead['subtitle'] ?? '') !== '')
            <div class="brand-text">
                @if (($letterhead['name'] ?? '') !== '')
                    <div class="brand">{{ $letterhead['name'] }}</div>
                @endif
                @if (($letterhead['subtitle'] ?? '') !== '')
                    <div class="brand-subtitle">{{ $letterhead['subtitle'] }}</div>
                @endif
            </div>
        @endif
        <span class="doc-title">@yield('title')</span>
    </div>

    {{--
        The columns are sanitized rich text (bold, highlight, italic, link), rendered
        by RichTextRenderer, so they are printed unescaped.
    --}}
    <div class="page-footer">
        @if (! empty($letterhead['columns']))
            <table class="footer-columns">
                <tr>
                    @foreach ($letterhead['columns'] as $column)
                        <td class="footer-column footer-column-{{ $loop->iteration }}"><div class="footer-column-content">{!! $column !!}</div></td>
                    @endforeach
                </tr>
            </table>
        @endif
    </div>

    <h1>@yield('title')</h1>

    @yield('content')
</body>
</html>
