<?php

namespace Taily\Http\Controllers\Internal;

use Illuminate\Http\JsonResponse;
use Taily\Http\Controllers\Controller;
use Taily\Support\LegalDocuments;

/**
 * The public data protection statement and imprint (no login needed).
 */
class PublicLegalController extends Controller
{
    public function show(string $document, LegalDocuments $legal): JsonResponse
    {
        abort_unless(in_array($document, LegalDocuments::DOCUMENTS, true), 404);

        return response()->json($legal->public($document));
    }
}
