<?php

namespace Taily\Http\Controllers\Internal;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Taily\Http\Controllers\Controller;
use Taily\Support\ContractPdfService;
use Taily\Support\Letterhead;
use Taily\Support\RichText\RichTextField;
use Taily\Support\RichText\RichTextRule;

/**
 * The letterhead (logo, organization name, footer columns) of every generated
 * contract PDF. Everyone signed in may look, only admins may change.
 */
class LetterheadSettingsController extends Controller
{
    public const LOGO_MAX_KILOBYTES = 2048;

    public function __construct()
    {
        $this->middleware('admin')->only(['update', 'preview']);
    }

    public function show(Letterhead $letterhead): JsonResponse
    {
        return response()->json($this->payload($letterhead));
    }

    /**
     * Sent as multipart (the logo is a file), hence POST: PHP does not parse
     * multipart bodies of PUT requests.
     */
    public function update(Request $request, Letterhead $letterhead): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['nullable', 'string', 'max:'.Letterhead::NAME_MAX_LENGTH],
            'columns' => ['present', 'array', 'max:'.Letterhead::MAX_COLUMNS],
            'columns.*' => ['nullable', new RichTextRule(RichTextField::LetterheadColumn)],
            'logo' => ['nullable', 'file', 'mimes:png,jpg,jpeg', 'max:'.self::LOGO_MAX_KILOBYTES],
            'remove_logo' => ['nullable', 'boolean'],
        ], [
            'columns.max' => 'Der Briefkopf hat höchstens drei Fußzeilen-Spalten.',
            'logo.mimes' => 'Das Logo muss eine PNG- oder JPG-Datei sein.',
            'logo.max' => 'Das Logo darf höchstens 2 MB groß sein.',
        ]);

        $letterhead->save(
            $validated,
            $request->file('logo'),
            $request->boolean('remove_logo'),
        );

        return response()->json([
            'message' => 'Briefkopf gespeichert.',
            ...$this->payload($letterhead),
        ]);
    }

    /**
     * A short sample document through the real contract layout, using the
     * saved letterhead.
     */
    public function preview(ContractPdfService $pdf): Response
    {
        return response($pdf->generatePreview(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="briefkopf-vorschau.pdf"',
        ]);
    }

    /**
     * @return array{name: string, columns: list<array<string, mixed>>, logo_url: string|null}
     */
    private function payload(Letterhead $letterhead): array
    {
        $stored = $letterhead->get();

        return [
            'name' => $stored['name'],
            'columns' => $stored['columns'],
            // A data URI: the logo is private to the instance's admin area
            // and small (<= 2 MB), so no signed route is needed.
            'logo_url' => $letterhead->forLayout()['logoSrc'],
        ];
    }
}
