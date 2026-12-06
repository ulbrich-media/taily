<?php

namespace Taily\Http\Controllers\Internal;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Taily\Http\Controllers\Controller;
use Taily\Models\Animal;
use Taily\Support\DocumentPresenter;
use Taily\Support\UploadLimits;

class AnimalDocumentController extends Controller
{
    public function store(Request $request, Animal $animal): JsonResponse
    {
        // `mimes` checks the sniffed content type, so only PDFs and the listed
        // image formats pass (no video, svg, html or executables).
        $request->validate([
            'file' => 'required|file|mimes:pdf,jpg,jpeg,png,webp,gif|max:'.UploadLimits::DOCUMENT_KB,
        ]);

        $media = $animal->addMedia($request->file('file'))->toMediaCollection('documents');

        return response()->json([
            'message' => 'Dokument erfolgreich hochgeladen.',
            'data' => DocumentPresenter::format($media),
        ], 201);
    }

    public function destroy(Animal $animal, string $document): JsonResponse
    {
        $media = $animal->getMedia('documents')->firstWhere('uuid', $document);

        if (! $media) {
            abort(404);
        }

        $media->delete();

        return response()->json([
            'message' => 'Dokument erfolgreich gelöscht.',
        ]);
    }
}
