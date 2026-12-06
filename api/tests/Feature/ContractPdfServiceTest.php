<?php

namespace Taily\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use setasign\Fpdi\Fpdi;
use setasign\Fpdi\PdfParser\StreamReader;
use Taily\Models\Adoption;
use Taily\Models\Animal;
use Taily\Models\AnimalType;
use Taily\Models\ContractSigningProcess;
use Taily\Models\Organization;
use Taily\Models\Person;
use Taily\Support\CaseFile\FieldCatalogue;
use Taily\Support\ContractPdfService;
use Taily\Support\ContractSigningService;
use Taily\Support\Letterhead;
use Taily\Support\RichText\RichText;
use Taily\Tests\Concerns\CreatesContractTemplates;
use Taily\Tests\TestCase;

class ContractPdfServiceTest extends TestCase
{
    use CreatesContractTemplates;
    use RefreshDatabase;

    private function createAdoption(bool $withMediator = true, bool $withOrganization = true): Adoption
    {
        $animalType = AnimalType::create(['title' => 'Hund']);

        $animal = Animal::create([
            'animal_type_id' => $animalType->id,
            'name' => 'Bello',
            'gender' => 'male',
        ]);

        $mediatorId = null;
        if ($withMediator) {
            $organizationId = null;
            if ($withOrganization) {
                $organizationId = Organization::create(['name' => 'Tierheim Musterstadt'])->id;
            }

            $mediatorId = Person::create([
                'first_name' => 'Maria',
                'last_name' => 'Vermittlerin',
                'organization_id' => $organizationId,
            ])->id;
        }

        $applicant = Person::create([
            'first_name' => 'Anna',
            'last_name' => 'Übernehmerin',
        ]);

        return Adoption::create([
            'animal_id' => $animal->id,
            'mediator_id' => $mediatorId,
            ...Adoption::applicantDataFrom($applicant),
            'applicant_person_id' => $applicant->id,
            'contract_signed' => false,
        ]);
    }

    public function test_generate_renders_a_pdf_when_mediator_has_an_organization(): void
    {
        $adoption = $this->createAdoption(withMediator: true, withOrganization: true);

        $pdf = (new ContractPdfService)->generate($adoption, $this->contractTemplate($adoption));

        $this->assertStringStartsWith('%PDF', $pdf);
    }

    public function test_generate_renders_a_pdf_when_adoption_has_no_mediator(): void
    {
        $adoption = $this->createAdoption(withMediator: false);

        $pdf = (new ContractPdfService)->generate($adoption, $this->contractTemplate($adoption));

        $this->assertStringStartsWith('%PDF', $pdf);
    }

    public function test_generate_renders_a_pdf_when_mediator_has_no_organization(): void
    {
        $adoption = $this->createAdoption(withMediator: true, withOrganization: false);

        $pdf = (new ContractPdfService)->generate($adoption, $this->contractTemplate($adoption));

        $this->assertStringStartsWith('%PDF', $pdf);
    }

    public function test_the_configured_sections_and_wording_are_rendered(): void
    {
        [$adoption] = $this->createAdoptionWithFullDetails();
        $template = $this->contractTemplate($adoption);
        $template->update([
            'title' => 'Übernahmevertrag',
            'body' => RichText::doc(
                RichText::heading('Pflichten'),
                RichText::paragraph([RichText::text('Das Tier wird '), RichText::text('artgerecht', ['bold']), RichText::text(' gehalten.')]),
                RichText::paragraph('<script>alert(1)</script>'),
                ['type' => 'image', 'attrs' => ['src' => '/etc/hosts']],
            ),
            'animal_fields' => [['key' => 'animal.color', 'required' => true], ['key' => 'animal.breed', 'required' => false]],
            'mediator_fields' => [],
            'adopter_fields' => [['key' => 'date_of_birth', 'required' => true]],
        ]);

        $html = (new ContractPdfService)->renderBody($adoption, $template->fresh());

        $this->assertStringContainsString('<span class="doc-title">Übernahmevertrag</span>', $html);
        $this->assertStringContainsString('Braun-Weiß', $html);
        $this->assertStringContainsString('15.03.1990', $html);
        $this->assertStringContainsString('<h2>Pflichten</h2>', $html);
        $this->assertStringContainsString('<strong>artgerecht</strong>', $html);
        // HTML in the wording is escaped, not rendered.
        $this->assertStringNotContainsString('<script>', $html);
        $this->assertStringContainsString('&lt;script&gt;', $html);
        // Images too: dompdf would embed any local file they point to.
        $this->assertStringNotContainsString('/etc/hosts', $html);
        // An optional field without a value is left out.
        $this->assertStringNotContainsString('Rasse', $html);
        // The fixed fields are printed although the template doesn't list them.
        $this->assertStringContainsString('Bello', $html);
        $this->assertStringContainsString('Maria Vermittlerin', $html);
        $this->assertStringContainsString('Übernehmerin', $html);
        // The photo is printed when the animal has one, and left out otherwise.
        $this->assertStringNotContainsString('animal-photo"', $html);

        Storage::fake('animal-pictures');
        $adoption->animal->addMedia(UploadedFile::fake()->image('bello.jpg', 40, 30))->toMediaCollection('pictures');

        $html = (new ContractPdfService)->renderBody($adoption->fresh(), $template->fresh());
        $this->assertStringContainsString('class="animal-photo"', $html);
    }

    public function test_filename_includes_a_slugified_animal_name_and_the_adoption_id(): void
    {
        $adoption = $this->createAdoption();

        $filename = (new ContractPdfService)->filename($adoption);

        $this->assertSame("schutzvertrag-bello-{$adoption->id}.pdf", $filename);
    }

    public function test_generate_renders_a_pdf_when_the_animal_has_no_picture(): void
    {
        $adoption = $this->createAdoption();

        $pdf = (new ContractPdfService)->generate($adoption, $this->contractTemplate($adoption));

        $this->assertStringStartsWith('%PDF', $pdf);
    }

    public function test_generate_embeds_the_animals_first_picture(): void
    {
        $adoption = $this->createAdoption();
        $adoption->animal->addMedia(UploadedFile::fake()->image('bello.jpg', 400, 300))->toMediaCollection('pictures');

        $pdf = (new ContractPdfService)->generate($adoption->fresh(), $this->contractTemplate($adoption));

        $this->assertStringStartsWith('%PDF', $pdf);
        $this->assertStringContainsString('/Subtype /Image', $pdf);
    }

    public function test_generate_does_not_pick_a_video_from_the_pictures_collection_as_the_photo(): void
    {
        $adoption = $this->createAdoption();
        $adoption->animal->addMedia(UploadedFile::fake()->create('bello.mp4', 10, 'video/mp4'))->toMediaCollection('pictures');

        $pdf = (new ContractPdfService)->generate($adoption->fresh(), $this->contractTemplate($adoption));

        $this->assertStringStartsWith('%PDF', $pdf);
        $this->assertStringNotContainsString('/Subtype /Image', $pdf);
    }

    public function test_generate_embeds_or_gracefully_skips_a_webp_picture(): void
    {
        if (! function_exists('imagewebp') || ! function_exists('imagecreatefromwebp')) {
            $this->markTestSkipped('GD in this environment has no webp support, not even to prepare the test fixture.');
        }

        $adoption = $this->createAdoption();
        $adoption->animal->addMedia(UploadedFile::fake()->image('bello.webp', 400, 300))->toMediaCollection('pictures');

        $pdf = (new ContractPdfService)->generate($adoption->fresh(), $this->contractTemplate($adoption));

        // Whether the environment's GD build can decode webp or not, this
        // must never throw — no photo (missing GD webp support) is an
        // acceptable outcome here, a broken generation is not.
        $this->assertStringStartsWith('%PDF', $pdf);
    }

    /**
     * @return array{0: Adoption, 1: Organization}
     */
    private function createAdoptionWithFullDetails(): array
    {
        $animalType = AnimalType::create(['title' => 'Hund']);
        app(FieldCatalogue::class)->ensureBuiltIns($animalType);

        $organization = Organization::create([
            'name' => 'Tierheim Musterstadt',
            'email' => 'info@tierheim-musterstadt.de',
            'phone' => '030 1234567',
            'street_line' => 'Tierheimweg',
            'street_line_additional' => '1',
            'postal_code' => '12345',
            'city' => 'Musterstadt',
        ]);

        $mediator = Person::create([
            'first_name' => 'Maria',
            'last_name' => 'Vermittlerin',
            'organization_id' => $organization->id,
        ]);

        $animal = Animal::create([
            'animal_type_id' => $animalType->id,
            'name' => 'Bello',
            'gender' => 'male',
            'color' => 'Braun-Weiß',
            'date_of_birth' => '2020-05-01',
        ]);

        $applicant = Person::create([
            'first_name' => 'Anna',
            'last_name' => 'Übernehmerin',
            'date_of_birth' => '1990-03-15',
        ]);

        $adoption = Adoption::create([
            'animal_id' => $animal->id,
            'mediator_id' => $mediator->id,
            ...Adoption::applicantDataFrom($applicant),
            'applicant_person_id' => $applicant->id,
            'contract_signed' => false,
        ]);

        return [$adoption, $organization];
    }

    public function test_generate_renders_the_contract_fields_the_frame_and_the_page_count(): void
    {
        [$adoption] = $this->createAdoptionWithFullDetails();

        $pdf = (new ContractPdfService)->generate($adoption, $this->contractTemplate($adoption));
        $text = $this->extractText($pdf);

        $this->assertStringContainsString('Braun-Wei', $text); // "ß" is dropped by the core-font-only extraction regex
        $this->assertStringContainsString('01.05.2020', $text);
        $this->assertStringContainsString('15.03.1990', $text);
        // The example template doesn't print the mediator's organization.
        $this->assertStringNotContainsString('Tierheim Musterstadt', $text);

        // What the layout draws around the document rather than the
        // template: the brand, this document's own title, the installation's
        // footer, and the page number stamped into that footer's band.
        $this->assertStringContainsString('Schutzvertrag', $text);
        $this->assertStringContainsString('Seite', $text);
        // With nothing configured the letterhead is empty: no placeholder.
        $this->assertStringNotContainsString('Taily', $text);
        $this->assertStringNotContainsString('taily.example', $text);

        app(Letterhead::class)->save([
            'name' => 'Tierschutz Beispiel',
            'columns' => [RichText::doc(RichText::paragraph('Kontakt: kontakt@taily.example'))],
        ]);

        $text = $this->extractText((new ContractPdfService)->generate($adoption, $this->contractTemplate($adoption)));

        $this->assertStringContainsString('Tierschutz Beispiel', $text);
        $this->assertStringContainsString('taily.example', $text);
    }

    public function test_generate_embeds_the_applications_own_typefaces(): void
    {
        $adoption = $this->createAdoption();

        $pdf = (new ContractPdfService)->generate($adoption, $this->contractTemplate($adoption));

        // dompdf falls back to its default font without a word when a
        // registered face cannot be read — a wrong path, an unreadable font
        // cache directory — so the only way to know the documents are set in
        // the app's own families is to look for them in the output.
        $this->assertStringContainsString('PublicSans-Regular', $pdf);
        $this->assertStringContainsString('PublicSans-Bold', $pdf);
        $this->assertStringContainsString('Fraunces', $pdf);
    }

    public function test_the_contract_and_the_appendix_share_one_frame_under_their_own_titles(): void
    {
        [$process] = $this->completedProcessWithFrozenPdf();
        $service = new ContractPdfService;

        app(Letterhead::class)->save([
            'name' => 'Tierschutz Beispiel',
            'columns' => [RichText::doc(RichText::paragraph('Kontakt'))],
        ]);

        $body = $service->renderBody($process->adoption, $this->contractTemplate($process->adoption));
        $appendix = $service->renderAppendix($process);

        // Both documents extend contracts/layout.blade.php, which is what
        // makes a logo or footer change in that one file reach all of them.
        // Only the title each document names itself by differs.
        $this->assertStringContainsString('<span class="doc-title">Schutzvertrag</span>', $body);
        $this->assertStringContainsString('<span class="doc-title">Unterschriften</span>', $appendix);

        foreach (['<div class="brand">Tierschutz Beispiel</div>', 'class="page-footer"', 'class="footer-column footer-column-1"'] as $frame) {
            $this->assertStringContainsString($frame, $body);
            $this->assertStringContainsString($frame, $appendix);
        }
    }

    public function test_generate_no_longer_renders_a_signature_line(): void
    {
        [$adoption] = $this->createAdoptionWithFullDetails();

        $pdf = (new ContractPdfService)->generate($adoption, $this->contractTemplate($adoption));
        $text = $this->extractText($pdf);

        $this->assertStringNotContainsString('Unterschrift', $text);
    }

    public function test_render_body_includes_the_manual_signature_block_only_when_asked(): void
    {
        [$adoption] = $this->createAdoptionWithFullDetails();
        $template = $this->contractTemplate($adoption);
        $service = new ContractPdfService;

        $without = $service->renderBody($adoption, $template);
        $with = $service->renderBody($adoption, $template, true);

        $this->assertStringNotContainsString('manual-signatures', $without);
        $this->assertStringContainsString('class="manual-signatures"', $with);
        $this->assertStringContainsString('Ort, Datum', $with);
        // Under each signature line: the signer's name in bold, the role after it.
        $this->assertMatchesRegularExpression(
            '~<span class="signature-name">'.preg_quote(e($adoption->mediator->full_name), '~').'</span> \(Vermittler:in\)~',
            $with,
        );
        $this->assertMatchesRegularExpression(
            '~<span class="signature-name">'.preg_quote(e($adoption->applicant_full_name), '~').'</span> \(Adoptant:in\)~',
            $with,
        );
    }

    public function test_generate_renders_the_manual_signature_block_only_when_asked(): void
    {
        [$adoption] = $this->createAdoptionWithFullDetails();
        $template = $this->contractTemplate($adoption);
        $service = new ContractPdfService;

        $default = $this->extractText($service->generate($adoption, $template));
        $manual = $this->extractText($service->generate($adoption, $template, withManualSignatures: true));

        $this->assertStringNotContainsString('Ort, Datum', $default);
        $this->assertStringContainsString('Ort, Datum', $manual);
        $this->assertStringContainsString('Unterschrift', $manual);
    }

    public function test_the_manual_signature_block_moves_whole_onto_a_new_page_when_it_does_not_fit(): void
    {
        [$adoption] = $this->createAdoptionWithFullDetails();
        $template = $this->contractTemplate($adoption);
        $service = new ContractPdfService;

        $grewByOnePage = false;

        // Sweep the body length so one run ends close enough to the bottom of
        // a page that the block cannot share it.
        for ($paragraphs = 1; $paragraphs <= 40; $paragraphs++) {
            $template->update([
                'body' => RichText::doc(...array_fill(0, $paragraphs, RichText::paragraph('Das Tier wird artgerecht gehalten und gepflegt.'))),
            ]);
            $template = $template->fresh();

            $plain = $service->generate($adoption, $template);
            $manual = $service->generate($adoption, $template, withManualSignatures: true);

            $this->assertLessThanOrEqual($this->pageCount($plain) + 1, $this->pageCount($manual));
            // However the block is placed, each of the two fields is printed once.
            $this->assertSame(2, substr_count($this->extractText($manual), 'Ort, Datum'));

            // The whole block (both signature captions and both place/date
            // lines) sits on one page, never split. Only the mediator's name
            // is checked: the text extraction garbles the adopter's umlaut.
            $withDate = array_filter($this->pageTexts($manual), fn (string $t) => str_contains($t, 'Ort, Datum'));
            $this->assertCount(1, $withDate, "The \"Ort, Datum\" lines are split across pages (body of $paragraphs paragraphs).");
            $blockText = reset($withDate);
            $this->assertSame(2, substr_count($blockText, 'Ort, Datum'));
            $this->assertStringContainsString('Vermittler:in', $blockText);
            $this->assertStringContainsString('Adoptant:in', $blockText);
            $this->assertStringContainsString($adoption->mediator->full_name, $blockText);

            if ($this->pageCount($manual) === $this->pageCount($plain) + 1) {
                $grewByOnePage = true;
            }
        }

        $this->assertTrue($grewByOnePage, 'No body length pushed the signature block onto its own page.');
    }

    /**
     * @return array{0: ContractSigningProcess, 1: string}
     */
    private function completedProcessWithFrozenPdf(): array
    {
        Storage::fake('contract-signing-document');

        $adoption = $this->createAdoption();
        $pdfService = new ContractPdfService;
        $signingService = new ContractSigningService;

        $unsigned = $pdfService->generate($adoption, $this->contractTemplate($adoption));
        $process = $signingService->start($adoption, 'default', $unsigned);
        $signingService->recordMediatorSignature($process, 'Maria Vermittlerin', true, true, true);
        $signingService->recordAdopterSignature($process, 'Anna Übernehmerin', true, true, true);

        return [$process->fresh(), $unsigned];
    }

    /**
     * The extracted text of every page, in page order.
     *
     * @return list<string>
     */
    private function pageTexts(string $pdf): array
    {
        // generate() re-imports every page with FPDI, which writes each page
        // as a form XObject in page order. (Importing a single page again
        // would drag the shared resources, and so every page, along.)
        preg_match_all('/<<(?:(?!endobj).)*?\/Subtype\s*\/Form(?:(?!endobj).)*?>>\s*stream\r?\n(.*?)\nendstream/s', $pdf, $matches);

        $texts = array_map(fn (string $stream) => $this->extractText("stream\n{$stream}\nendstream"), $matches[1]);

        $this->assertCount($this->pageCount($pdf), $texts, 'Expected one form XObject per page.');

        return $texts;
    }

    private function pageCount(string $pdf): int
    {
        return (new Fpdi)->setSourceFile(StreamReader::createByString($pdf));
    }

    /**
     * Every stream blob long enough to be page content or an embedded font.
     *
     * @return list<string>
     */
    private function significantStreams(string $pdf): array
    {
        // FPDI ends every stream with a bare "\nendstream". Don't accept an
        // optional "\r" before it: compressed data that happens to end in a
        // 0x0D byte would lose that byte, fail to inflate and leave the
        // extracted text empty (an intermittent failure on about 1 in 100 runs).
        preg_match_all('/stream\r?\n(.*?)\nendstream/s', $pdf, $matches);

        return array_values(array_filter($matches[1], fn (string $stream) => strlen($stream) > 40));
    }

    public function test_generate_returns_a_pdf_that_can_be_imported_again(): void
    {
        $adoption = $this->createAdoption();

        $pdf = (new ContractPdfService)->generate($adoption, $this->contractTemplate($adoption));

        // Normalised through FPDI on the way out, so the bytes signers review
        // are already the post-import rendering — see appendSignaturePages().
        $this->assertStringStartsWith('%PDF', $pdf);
        $this->assertGreaterThanOrEqual(1, $this->pageCount($pdf));
    }

    public function test_links_in_the_contract_body_survive_generate_and_append_signature_pages(): void
    {
        Storage::fake('contract-signing-document');

        $adoption = $this->createAdoption();
        $template = $this->contractTemplate($adoption);
        $template->update([
            'body' => RichText::doc(RichText::paragraph([
                ['type' => 'text', 'text' => 'Website', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://example.org/datenschutz']]]],
                RichText::text(' und '),
                ['type' => 'text', 'text' => 'E-Mail', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'mailto:team@example.org']]]],
            ])),
        ]);

        $pdfService = new ContractPdfService;
        $unsigned = $pdfService->generate($adoption, $template->fresh());

        $this->assertLinksPresent($unsigned);

        $signingService = new ContractSigningService;
        $process = $signingService->start($adoption, 'default', $unsigned);
        $signingService->recordMediatorSignature($process, 'Maria Vermittlerin', true, true, true);
        $signingService->recordAdopterSignature($process, 'Anna Übernehmerin', true, true, true);

        $this->assertLinksPresent($pdfService->appendSignaturePages($unsigned, $process->fresh()));
    }

    private function assertLinksPresent(string $pdf): void
    {
        $this->assertMatchesRegularExpression('#/Subtype\s*/Link#', $pdf);
        $this->assertStringContainsString('https://example.org/datenschutz', $pdf);
        $this->assertStringContainsString('mailto:team@example.org', $pdf);
        $this->assertMatchesRegularExpression('#/URI\s*\(#', $pdf);
    }

    public function test_append_signature_pages_keeps_the_contract_pages_and_adds_the_appendix(): void
    {
        [$process, $unsigned] = $this->completedProcessWithFrozenPdf();

        $final = (new ContractPdfService)->appendSignaturePages($unsigned, $process);

        $this->assertStringStartsWith('%PDF', $final);
        $this->assertGreaterThan(
            $this->pageCount($unsigned),
            $this->pageCount($final),
            'The final document must have more pages than the contract it wraps.'
        );
    }

    public function test_append_signature_pages_carries_the_contract_content_over_verbatim(): void
    {
        [$process, $unsigned] = $this->completedProcessWithFrozenPdf();

        $final = (new ContractPdfService)->appendSignaturePages($unsigned, $process);

        // The whole-file bytes necessarily differ — appending shifts every
        // xref offset. What must not differ is the contract's own page
        // content, which FPDI carries across as an embedded form XObject.
        // This is the property the evidentiary claim rests on: the pages in
        // the final document are the pages that were signed, not a re-render.
        $carried = $this->significantStreams($unsigned);
        $this->assertNotEmpty($carried);

        foreach ($carried as $stream) {
            $this->assertStringContainsString(
                $stream,
                $final,
                'A contract content stream was altered while appending the signature pages.'
            );
        }
    }

    /** All drawable text in the document, decompressed out of its content streams. */
    private function extractText(string $pdf): string
    {
        $text = '';

        foreach ($this->significantStreams($pdf) as $stream) {
            $raw = @gzuncompress($stream);

            if ($raw === false) {
                continue;
            }

            // dompdf writes core-font text as an array of literal strings:
            // BT ... [(Unterschriften)] TJ ET
            if (preg_match_all('/\\(((?:[^()\\\\]|\\\\.)*)\\)[\\]\\s]*T[jJ]/', $raw, $matches)) {
                // Core fonts write plain bytes; subset TrueType fonts (the
                // italic signature name, the monospace hash) write UTF-16BE,
                // so drop the null padding to compare both as ASCII.
                $text .= str_replace("\0", '', implode(' ', $matches[1])).' ';
            }
        }

        return $text;
    }

    public function test_append_signature_pages_renders_the_typed_names_and_audit_trail(): void
    {
        [$process, $unsigned] = $this->completedProcessWithFrozenPdf();

        $final = (new ContractPdfService)->appendSignaturePages($unsigned, $process);
        $text = $this->extractText($final);

        // The appendix is the only part rendered fresh at completion, so this
        // is the only place the signature evidence can have come from.
        $this->assertStringContainsString('Unterschriften', $text);
        $this->assertStringContainsString('Vermittlerin', $text);
        $this->assertStringContainsString('bernehmerin', $text);
        $this->assertStringContainsString('Verlauf des Vertrags', $text);
    }

    public function test_append_signature_pages_does_not_re_render_the_contract_template(): void
    {
        [$process, $unsigned] = $this->completedProcessWithFrozenPdf();

        // Point the process at a template key that no longer exists. A
        // re-rendering implementation would abort with a 404; an appending
        // one never touches the template at all.
        $process->template_key = 'gone';
        $process->save();

        $final = (new ContractPdfService)->appendSignaturePages($unsigned, $process->fresh());

        $this->assertStringStartsWith('%PDF', $final);
    }
}
