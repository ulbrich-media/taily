<?php

namespace Taily\Http\Controllers\Internal;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Taily\Http\Controllers\Controller;
use Taily\Support\LegalDocuments;
use Taily\Support\RichText\RichTextField;
use Taily\Support\RichText\RichTextRule;

/**
 * Data protection statement and imprint of the instance. Everyone signed in
 * may look, only admins may change.
 */
class LegalSettingsController extends Controller
{
    public function __construct()
    {
        $this->middleware('admin')->only(['update']);
    }

    public function show(LegalDocuments $legal): JsonResponse
    {
        return response()->json($this->payload($legal));
    }

    public function update(Request $request, LegalDocuments $legal): JsonResponse
    {
        $rules = [];

        foreach (LegalDocuments::DOCUMENTS as $document) {
            $rules[$document] = 'required|array';
            $rules["$document.mode"] = ['required', Rule::in(LegalDocuments::MODES)];
            $rules["$document.url"] = [
                'nullable',
                Rule::requiredIf(fn () => $request->input("$document.mode") === LegalDocuments::MODE_LINK),
                'string',
                'max:2048',
                'regex:~^https?://\S+$~i',
            ];
            $rules["$document.content"] = ['nullable', new RichTextRule(RichTextField::LegalDocument)];
        }

        $validated = $request->validate($rules, [
            '*.url.required' => 'Bitte gib eine URL an.',
            '*.url.regex' => 'Bitte gib eine gültige URL an, die mit http:// oder https:// beginnt.',
        ]);

        foreach (LegalDocuments::DOCUMENTS as $document) {
            $legal->save($document, $validated[$document]);
        }

        return response()->json([
            'message' => 'Rechtliche Texte gespeichert.',
            ...$this->payload($legal),
        ]);
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function payload(LegalDocuments $legal): array
    {
        return [
            LegalDocuments::PRIVACY => $legal->get(LegalDocuments::PRIVACY),
            LegalDocuments::IMPRINT => $legal->get(LegalDocuments::IMPRINT),
        ];
    }
}
