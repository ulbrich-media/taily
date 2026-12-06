<?php

namespace Taily\Support;

use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as PdfWrapper;
use Dompdf\Dompdf;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use setasign\Fpdi\Fpdi;
use setasign\Fpdi\PdfParser\StreamReader;
use setasign\Fpdi\PdfReader\PageBoundaries;
use Taily\Enums\ContractSignerRole;
use Taily\Models\Adoption;
use Taily\Models\Animal;
use Taily\Models\ContractSigner;
use Taily\Models\ContractSigningAuditEvent;
use Taily\Models\ContractSigningProcess;
use Taily\Models\ContractTemplate;
use Taily\Models\User;

class ContractPdfService
{
    /**
     * dompdf caches the metrics of every `@font-face` the contract layout
     * registers as a file in its font directory, and aborts the render if it
     * cannot write them. No Laravel installation ships that directory, so
     * creating it is part of being able to render at all — cheap enough to
     * do on construction, since this service is only built to produce a
     * contract in the first place.
     */
    public function __construct()
    {
        File::ensureDirectoryExists(config('dompdf.options.font_dir', storage_path('fonts')));
    }

    /**
     * Render the given adoption's contract template to unsigned PDF bytes.
     *
     * The dompdf output is passed through FPDI before being returned, so the
     * artifact signers review is already the post-import rendering.
     * appendSignaturePages() imports the very same way at completion, which
     * means nothing can be silently dropped between the document that was
     * signed and the document that is delivered.
     */
    public function generate(Adoption $adoption, ContractTemplate $template, bool $withManualSignatures = false): string
    {
        $pdf = $this->render($this->renderBody($adoption, $template, $withManualSignatures));
        $pdf->render();
        $this->stampPageNumbers($pdf->getDomPDF());

        return $this->assemble([$pdf->output()]);
    }

    /**
     * A short sample document through the real layout with the saved
     * letterhead, for the settings page's preview button. Runs the same
     * render, page-number stamp and assemble path as generate().
     */
    public function generatePreview(): string
    {
        $pdf = $this->render(view('taily::contracts.letterhead-preview')->render());
        $pdf->render();
        $this->stampPageNumbers($pdf->getDomPDF());

        return $this->assemble([$pdf->output()]);
    }

    /**
     * The template's contract as an admin would see it, for the preview on
     * the template's edit page. Renders the saved template through the same
     * render, page-number stamp and assemble path as generate(), with an
     * in-memory adoption (never persisted) built from demo data: the first
     * available animal, static adopter values and the signed-in user's
     * Person as mediator. Whatever has no value prints as a placeholder.
     */
    public function generateTemplatePreview(ContractTemplate $template, ?User $user): string
    {
        $adoption = $this->previewAdoption($template, $user);

        $html = view('taily::contracts.configured', $this->viewData($adoption, $template, false, true))->render();
        $pdf = $this->render($html);
        $pdf->render();
        $this->stampPageNumbers($pdf->getDomPDF());

        return $this->assemble([$pdf->output()]);
    }

    /**
     * The in-memory demo adoption behind generateTemplatePreview().
     */
    public function previewAdoption(ContractTemplate $template, ?User $user): Adoption
    {
        $animal = Animal::where('animal_type_id', $template->animal_type_id)->orderBy('created_at')->orderBy('id')->first()
            ?? Animal::orderBy('created_at')->orderBy('id')->first();
        $animal?->load(['animalType', 'media']);

        // The field catalogue follows the animal's type, so the preview animal
        // always carries the template's: without an animal, or with one of
        // another type, the adopter section and custom fields would vanish.
        // In memory only, nothing is saved.
        $animal ??= new Animal;
        if ($animal->animal_type_id !== $template->animal_type_id) {
            $animal->animal_type_id = $template->animal_type_id;
            $animal->setRelation('animalType', $template->animalType);
        }

        $mediator = $user?->person;
        $mediator?->load('organization');

        $adoption = new Adoption([
            'applicant_first_name' => 'Max',
            'applicant_last_name' => 'Mustermann',
            'applicant_email' => 'max.mustermann@example.com',
            'applicant_street_line' => 'Musterstraße 1',
            'applicant_postal_code' => '12345',
            'applicant_city' => 'Musterstadt',
            'applicant_country_code' => 'DE',
        ]);
        $adoption->setRelation('animal', $animal);
        $adoption->setRelation('mediator', $mediator);
        $adoption->setRelation('fieldValues', new EloquentCollection);
        $adoption->setRelation('requirements', new EloquentCollection);

        return $adoption;
    }

    /**
     * The contract body's HTML, exactly as dompdf receives it in generate().
     *
     * Split out so it can be inspected on its own — see the
     * `taily:preview-contract` command, which writes it to a file for
     * template debugging in a browser, where the edit-reload loop is a
     * fraction of a PDF render.
     */
    public function renderBody(Adoption $adoption, ContractTemplate $template, bool $withManualSignatures = false): string
    {
        return view('taily::contracts.configured', $this->viewData($adoption, $template, $withManualSignatures))->render();
    }

    /**
     * Build the final artifact by appending a signature-and-audit-trail
     * appendix to the frozen unsigned PDF.
     *
     * The contract body is never re-rendered: its pages are imported from
     * $unsignedPdfBytes, so completion touches neither the Blade template nor
     * the adoption's current database state. Only the appendix is rendered
     * fresh, which is the one part that is supposed to be new. See ADR-013.
     */
    public function appendSignaturePages(string $unsignedPdfBytes, ContractSigningProcess $process): string
    {
        $appendix = $this->render($this->renderAppendix($process))->output();

        return $this->assemble([$unsignedPdfBytes, $appendix]);
    }

    /**
     * The signature-and-audit-trail appendix's HTML, exactly as dompdf
     * receives it in appendSignaturePages(). Split out for the same reason
     * as renderBody().
     */
    public function renderAppendix(ContractSigningProcess $process): string
    {
        $process->loadMissing(['signers.person', 'auditEvents.signer.person', 'auditEvents.actor']);

        return view('taily::contracts.signature-appendix', [
            'process' => $process,
            'signerSections' => $this->signerSections($process),
            'processEvents' => $process->processAuditEvents(),
        ])->render();
    }

    /**
     * One section per signer, in signing order, each carrying the signer,
     * the identity to head it with, and that signer's own events.
     *
     * The heading's name and email are taken from the first event recorded
     * for the signer rather than from their Person record as it reads now:
     * the appendix is evidence of what was true while the contract was
     * being signed, and a later correction to someone's name must not
     * rewrite the document they already hold. The live record is the
     * fallback for a signer whose events predate those snapshots.
     *
     * @return Collection<int, array{signer: ContractSigner, name: string, email: string, events: EloquentCollection<int, ContractSigningAuditEvent>}>
     */
    private function signerSections(ContractSigningProcess $process): Collection
    {
        return $process->signers
            ->sortBy(fn (ContractSigner $signer) => $signer->role === ContractSignerRole::MEDIATOR ? 0 : 1)
            ->map(function (ContractSigner $signer) use ($process) {
                $events = $process->auditEventsFor($signer);

                return [
                    'signer' => $signer,
                    'name' => $events->first()?->subjectName() ?? $signer->name,
                    'email' => $events->first()?->subjectEmail() ?? $signer->email,
                    'events' => $events,
                ];
            })
            ->values();
    }

    /**
     * Hand $html to dompdf, subsetting the fonts the layout embeds.
     *
     * laravel-dompdf ships with font subsetting off, which writes a complete
     * copy of every embedded face into every document — several hundred KB
     * around a contract whose own content is a few KB, stored once per
     * contract and again per frozen and final artifact. Subsetting carries
     * only the glyphs a document actually uses. It is set per render rather
     * than in a published dompdf config, so nothing here depends on an
     * installation's own PDF settings.
     */
    private function render(string $html): PdfWrapper
    {
        return Pdf::setOption('enable_font_subsetting', true)->loadHtml($html);
    }

    /**
     * Build a download filename for the given adoption's contract PDF.
     */
    public function filename(Adoption $adoption): string
    {
        $animalName = str($adoption->animal?->name ?? 'Tier')->slug();

        return "schutzvertrag-{$animalName}-{$adoption->id}.pdf";
    }

    /**
     * Concatenate the given PDF documents into one, page by page.
     *
     * @param  list<string>  $documents  raw PDF bytes, in output order
     */
    private function assemble(array $documents): string
    {
        $pdf = new Fpdi;

        foreach ($documents as $document) {
            $this->importAllPages($pdf, $document);
        }

        return $pdf->Output('S');
    }

    /**
     * Copy every page of $bytes into $pdf, preserving each page's own size
     * and orientation rather than forcing the writer's default.
     *
     * FPDI carries each page over as a form XObject, so the page's content
     * stream is embedded unchanged — the container around it differs, the
     * rendered content does not. External links (URI annotations) are
     * imported too, so links in the contract stay clickable.
     */
    private function importAllPages(Fpdi $pdf, string $bytes): void
    {
        $pageCount = $pdf->setSourceFile(StreamReader::createByString($bytes));

        for ($pageNumber = 1; $pageNumber <= $pageCount; $pageNumber++) {
            $template = $pdf->importPage($pageNumber, PageBoundaries::CROP_BOX, true, true);
            $size = $pdf->getTemplateSize($template);

            $pdf->AddPage($size['orientation'], [$size['width'], $size['height']]);
            $pdf->useTemplate($template);
        }
    }

    /**
     * Every template renders through the one generic view (ADR-017); an
     * installation that needs more overrides that view.
     *
     * @return array<string, mixed>
     */
    private function viewData(Adoption $adoption, ContractTemplate $template, bool $withManualSignatures, bool $preview = false): array
    {
        // A preview adoption is never saved and arrives with its relations
        // set, so there is nothing to load.
        if (! $preview) {
            $adoption->load(['animal.animalType', 'animal.media', 'mediator.organization']);
        }

        $printout = app(ContractTemplateService::class)->printout($template, $adoption, $preview);

        return [
            'template' => $template,
            'adoption' => $adoption,
            'manualSignatures' => $withManualSignatures,
            'sections' => $printout['sections'],
            'animalPhoto' => $printout['photo'] && $adoption->animal !== null ? $this->animalPhotoDataUri($adoption->animal) : null,
            'body' => app(ContractTemplateService::class)->bodyHtml($template),
        ];
    }

    /**
     * The animal's first uploaded picture, embedded as a data URI so dompdf
     * can render it without hitting its remote-fetch/chroot restrictions.
     *
     * Returns null if there is no picture (the `pictures` collection can
     * also hold videos, which are skipped here) or if the format can't be
     * rendered in this environment — e.g. a webp upload without GD's webp
     * support compiled in. The template treats null exactly like "no
     * photo", never a broken-image icon.
     */
    private function animalPhotoDataUri(Animal $animal): ?string
    {
        $media = $animal->getProfilePictureMedia();

        if ($media === null) {
            return null;
        }

        if ($media->mime_type === 'image/webp' && ! function_exists('imagecreatefromwebp')) {
            return null;
        }

        $conversion = $media->hasGeneratedConversion('preview') ? 'preview' : '';
        $disk = $conversion !== '' ? ($media->conversions_disk ?? $media->disk) : $media->disk;

        $bytes = Storage::disk($disk)->get($media->getPathRelativeToRoot($conversion));

        if ($bytes === null) {
            return null;
        }

        return "data:{$media->mime_type};base64,".base64_encode($bytes);
    }

    /**
     * Stamp "Seite X von Y" into the header of every page of the body.
     *
     * dompdf has no CSS-only way to know the total page count while a page
     * is being laid out (its {PAGE_NUM}/{PAGE_COUNT} placeholders only work
     * through the PHP-eval mode or this canvas API), so the template itself
     * can't render this. The canvas-level page_text() API is the documented
     * way to do it without enabling isPhpEnabled, which would otherwise
     * broaden dompdf's execution surface for a template that has no other
     * reason to run embedded PHP: it defers drawing until every page
     * exists, then substitutes the placeholders per page.
     *
     * Positioned in the header band rendered by the template itself (see the
     * `.page-header` rule in contracts/layout.blade.php): right-aligned under
     * the document title, so the footer is left to the letterhead's columns.
     */
    private function stampPageNumbers(Dompdf $dompdf): void
    {
        $canvas = $dompdf->getCanvas();
        $fontMetrics = $dompdf->getFontMetrics();

        // The body font the layout registers, so the stamp is set in the
        // same type as the footer lines it sits beside. A layout that drops
        // the @font-face rules falls back to the core font rather than to
        // dompdf's default, which is what this text used to be set in.
        $font = $fontMetrics->getFont('Public Sans') ?? $fontMetrics->getFont('Helvetica');

        // The template's own header measurements, converted from CSS px to
        // the points this canvas works in (dompdf converts at 0.75): the
        // 40px side margin and the 9px font size. $topOffset is measured
        // from the sheet's top edge down to the text's top: the header band
        // starts 24px down (80px margin - 56px offset), its title line takes
        // 3px padding and 11px, and the stamp sits 4px under it (42px =
        // 31.5pt). Move the band in the template and these three have to
        // move with it.
        $fontSize = 6.75;
        $margin = 30.0;
        $topOffset = 31.5;

        // A callback per page, so the width is measured against the real
        // text and the stamp ends exactly at the right content edge (a
        // fixed-width placeholder left a gap on pages with fewer digits).
        $canvas->page_script(function (int $pageNumber, int $pageCount, $pageCanvas) use ($font, $fontSize, $margin, $topOffset, $fontMetrics): void {
            $text = "Seite {$pageNumber} von {$pageCount}";
            $textWidth = (float) $fontMetrics->getTextWidth($text, $font, $fontSize);
            $x = (float) $pageCanvas->get_width() - $margin - $textWidth;

            // #7c7c67, the muted colour the layout uses for the header subtitle.
            $pageCanvas->text($x, $topOffset, $text, $font, $fontSize, [124 / 255, 124 / 255, 103 / 255]);
        });
    }
}
