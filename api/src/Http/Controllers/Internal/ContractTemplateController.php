<?php

namespace Taily\Http\Controllers\Internal;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Taily\Http\Controllers\Controller;
use Taily\Models\ContractTemplate;
use Taily\Support\ContractPdfService;
use Taily\Support\ContractTemplateService;

/**
 * Administration of contract templates (ADR-017). Every user can read them,
 * like the other settings; only admins change them. Templates are archived
 * rather than deleted: signing processes refer to the template they were
 * generated from.
 */
class ContractTemplateController extends Controller
{
    public function __construct(
        private ContractTemplateService $templates,
    ) {
        $this->middleware('admin')->except(['index', 'show', 'fieldOptions']);
    }

    public function index(Request $request): JsonResponse
    {
        $animalTypeId = $request->query('animal_type_id');

        $templates = ContractTemplate::with('animalType')
            ->when(is_string($animalTypeId) && $animalTypeId !== '', fn ($query) => $query->where('animal_type_id', $animalTypeId))
            ->orderBy('name')->get()->sortBy(fn (ContractTemplate $template) => $template->animalType->title)->values();

        return response()->json($templates->map(fn (ContractTemplate $template) => $this->present($template)));
    }

    public function fieldOptions(): JsonResponse
    {
        return response()->json($this->templates->fieldOptions());
    }

    public function show(ContractTemplate $contractTemplate): JsonResponse
    {
        return response()->json($this->present($contractTemplate->load('animalType')));
    }

    public function store(Request $request): JsonResponse
    {
        $template = $this->templates->save(new ContractTemplate, $request->all());

        return response()->json([
            'message' => 'Vertragsvorlage angelegt.',
            'data' => $this->present($template),
        ], 201);
    }

    public function update(Request $request, ContractTemplate $contractTemplate): JsonResponse
    {
        $template = $this->templates->save($contractTemplate, $request->all());

        return response()->json([
            'message' => 'Vertragsvorlage gespeichert.',
            'data' => $this->present($template),
        ]);
    }

    /**
     * The saved template as a PDF with demo data, for the edit page's preview.
     */
    public function preview(Request $request, ContractTemplate $contractTemplate, ContractPdfService $pdf): Response
    {
        return response($pdf->generateTemplatePreview($contractTemplate, $request->user()), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="vertragsvorschau.pdf"',
            'Cache-Control' => 'no-store',
        ]);
    }

    public function archive(ContractTemplate $contractTemplate): JsonResponse
    {
        $contractTemplate->update(['archived_at' => now()]);

        return response()->json([
            'message' => 'Vertragsvorlage archiviert.',
            'data' => $this->present($contractTemplate->load('animalType')),
        ]);
    }

    public function restore(ContractTemplate $contractTemplate): JsonResponse
    {
        $contractTemplate->update(['archived_at' => null]);

        return response()->json([
            'message' => 'Vertragsvorlage wiederhergestellt.',
            'data' => $this->present($contractTemplate->load('animalType')),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function present(ContractTemplate $template): array
    {
        return [
            'id' => $template->id,
            'name' => $template->name,
            'title' => $template->title,
            'body' => $template->body,
            'animal_type' => ['id' => $template->animalType->id, 'title' => $template->animalType->title],
            'animal_fields' => $template->section('animal'),
            'mediator_fields' => $template->section('mediator'),
            'adopter_fields' => $template->section('adopter'),
            'archived_at' => $template->archived_at,
            'updated_at' => $template->updated_at,
        ];
    }
}
