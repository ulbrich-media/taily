<?php

namespace Database\Seeders\Support;

use Taily\Support\RichText\RichText;

/**
 * One showcase document per rich text profile, so seeded data shows every
 * feature of every location. Each document only uses the features of its
 * own profile, because the sanitizer drops the rest. The legal texts are
 * nonsense placeholder text on purpose: nothing here may read like real
 * legal content.
 */
final class SeedRichText
{
    private const LINK = 'https://example.org';

    /**
     * Page profile: bold, highlight, italic, headings 2 and 3, lists, links.
     *
     * @return array<string, mixed>
     */
    public static function page(string $lead = 'Ein liebenswertes Tier'): array
    {
        return RichText::doc(
            RichText::paragraph([
                RichText::text($lead, ['bold']),
                RichText::text(' sucht ein Zuhause. '),
                RichText::text('Besonders wichtig', ['highlight']),
                RichText::text(' ist uns ein '),
                RichText::text('ruhiges Umfeld', ['italic']),
                RichText::text(' – mehr dazu im '),
                RichText::link('Steckbrief', self::LINK.'/steckbrief'),
                RichText::text('.'),
            ]),
            RichText::heading('Charakter', 2),
            RichText::paragraph('Verschmust, neugierig und verspielt, aber auch gern für sich.'),
            RichText::heading('Alltag', 3),
            RichText::bulletList(['Ist stubenrein', 'Mag Kinder', 'Braucht Auslauf']),
            RichText::heading('Ablauf', 3),
            RichText::orderedList(['Kennenlernen', 'Vorkontrolle', 'Schutzvertrag']),
        );
    }

    /**
     * Print profile: the contract body. Neutral placeholder text.
     *
     * @return array<string, mixed>
     */
    public static function print(): array
    {
        return RichText::doc(
            RichText::paragraph([
                RichText::text('Hinweis: Dies ist eine Beispielvorlage zu Demonstrationszwecken und kein rechtssicherer, produktionsreifer Vertrag. Vor dem Einsatz muss sie durch eine eigene, rechtlich geprüfte Fassung ersetzt werden.', ['italic']),
            ]),
            RichText::heading('Bedingungen', 2),
            RichText::paragraph([
                RichText::text('Der/die Adoptant:in verpflichtet sich, das oben genannte Tier '),
                RichText::text('artgerecht', ['bold']),
                RichText::text(' zu halten, zu pflegen und tierärztlich zu versorgen.'),
            ]),
            RichText::heading('Pflichten', 3),
            RichText::bulletList([
                'Regelmäßige tierärztliche Vorsorge',
                [RichText::text('Meldung von '), RichText::text('Adressänderungen', ['highlight'])],
            ]),
            RichText::heading('Ablauf', 3),
            RichText::orderedList(['Unterzeichnung des Vertrags', 'Übergabe des Tieres', 'Kontakt nach vier Wochen']),
            RichText::paragraph([
                RichText::text('Eine Weitergabe an Dritte ist ohne vorherige schriftliche Zustimmung der vermittelnden Organisation untersagt. Mehr Informationen: '),
                RichText::link('example.org', self::LINK),
                RichText::text('.'),
            ]),
        );
    }

    /**
     * Embedded profile: an Info Block inside a form.
     *
     * @return array<string, mixed>
     */
    public static function embedded(): array
    {
        return RichText::doc(
            RichText::paragraph([
                RichText::text('Wir fragen das, um einschätzen zu können, ob das Tier zu dir passt. ', ['bold']),
                RichText::text('Wichtig', ['highlight']),
                RichText::text(' ist uns, dass du '),
                RichText::text('ehrlich', ['italic']),
                RichText::text(' antwortest; '),
                RichText::text('Veraltetes', ['strike']),
                RichText::text(' kannst du ignorieren. Feld: '),
                RichText::text('wohnsituation', ['code']),
                RichText::text('.'),
            ]),
            RichText::bulletList(['Wohnung oder Haus', 'Garten vorhanden']),
            RichText::orderedList(['Angaben prüfen', 'Absenden']),
            RichText::blockquote(RichText::paragraph('Ein gutes Zuhause beginnt mit offenen Antworten.')),
            RichText::horizontalRule(),
            RichText::paragraph([
                RichText::text('Fragen? '),
                RichText::link('Schreib uns', 'mailto:kontakt@taily.example'),
                RichText::text(' oder besuche '),
                RichText::link('example.org', self::LINK),
                RichText::text('.'),
            ]),
        );
    }

    /**
     * Document profile: a legal document with nonsense text. `$topic` makes
     * the documents differ.
     *
     * @return array<string, mixed>
     */
    public static function document(string $topic): array
    {
        return RichText::doc(
            RichText::heading("$topic: Platzhalter A", 2),
            RichText::paragraph([
                RichText::text('Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat.'),
                RichText::text(' Stet clita', ['bold']),
                RichText::text(' kasd gubergren, '),
                RichText::text('no sea', ['highlight']),
                RichText::text(' takimata '),
                RichText::text('sanctus', ['italic']),
                RichText::text(' est '),
                RichText::text('Lorem', ['strike']),
                RichText::text(' ipsum '),
                RichText::text('dolor_sit', ['code']),
                RichText::text('.'),
            ]),
            RichText::heading("$topic: Platzhalter B", 3),
            RichText::bulletList(['Lorem ipsum dolor', 'Sit amet consetetur', 'Sadipscing elitr']),
            RichText::orderedList(['Sed diam nonumy', 'Eirmod tempor', 'Invidunt ut labore']),
            RichText::blockquote(RichText::paragraph('At vero eos et accusam et justo duo dolores et ea rebum.')),
            RichText::horizontalRule(),
            RichText::paragraph([
                RichText::text('Duis autem vel eum iriure: '),
                RichText::link('example.org', self::LINK),
                RichText::text(' · '),
                RichText::link('kontakt@taily.example', 'mailto:kontakt@taily.example'),
                RichText::text(' · '),
                RichText::link('+49 30 1234567', 'tel:+49301234567'),
            ]),
        );
    }

    /**
     * Letterhead column: one paragraph with bold, highlight, italic, link.
     *
     * @return array<string, mixed>
     */
    public static function letterheadColumn(): array
    {
        return RichText::doc(RichText::paragraph([
            RichText::text('Online', ['bold']),
            ['type' => 'hardBreak'],
            RichText::text('Immer '),
            RichText::text('erreichbar', ['highlight']),
            ['type' => 'hardBreak'],
            RichText::text('Mo–Fr 9–17 Uhr', ['italic']),
            ['type' => 'hardBreak'],
            RichText::link('www.taily.example', 'https://www.taily.example'),
        ]));
    }
}
