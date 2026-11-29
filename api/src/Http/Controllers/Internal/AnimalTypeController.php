<?php

namespace Taily\Http\Controllers\Internal;

use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;
use Taily\Enums\AnimalTypeIcon;
use Taily\Enums\TiervermittlungSpecies;
use Taily\Http\Controllers\Controller;
use Taily\Http\Requests\CatalogIndexRequest;
use Taily\Http\Resources\AnimalTypeResource;
use Taily\Models\AnimalType;
use Taily\Services\AnimalTraitService;
use Taily\Support\CaseFile\FieldCatalogue;

class AnimalTypeController extends Controller
{
    public function __construct()
    {
        $this->middleware('admin')->only(['store', 'update', 'destroy']);
    }

    /**
     * Display a page of animal types, ordered by title (see
     * CatalogIndexRequest), with the counts the list shows for each
     * (see AnimalType::scopeWithListCounts). `per_page=0` only counts. Without any list
     * parameter all animal types are returned, which the pickers in other
     * forms still rely on.
     */
    public function index(CatalogIndexRequest $request): AnonymousResourceCollection|JsonResponse
    {
        if (! $request->wantsListView()) {
            $animalTypes = AnimalType::all();

            return response()->json([
                'data' => AnimalTypeResource::collection($animalTypes),
                'count' => $animalTypes->count(),
            ]);
        }

        if ($request->perPage() === 0) {
            return $request->countResponse(AnimalType::query());
        }

        return AnimalTypeResource::collection(
            AnimalType::query()
                ->withListCounts()
                ->orderBy('title')
                ->orderBy('id')
                ->paginate($request->perPage())
        );
    }

    /**
     * Store a newly created animal type.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255|unique:animal_types,title',
            'tiervermittlung_species' => ['nullable', Rule::enum(TiervermittlungSpecies::class)],
            'icon' => ['nullable', Rule::enum(AnimalTypeIcon::class)],
        ]);

        $animalType = AnimalType::create($validated);
        app(FieldCatalogue::class)->ensureBuiltIns($animalType);

        return response()->json([
            'message' => 'Tierart erfolgreich angelegt.',
            'data' => new AnimalTypeResource($animalType),
        ], 201);
    }

    /**
     * Display the specified animal type.
     */
    public function show(AnimalType $animalType): JsonResponse
    {
        return response()->json([
            'message' => 'Tierart gefunden.',
            'data' => new AnimalTypeResource($animalType),
        ]);
    }

    /**
     * Update the specified animal type.
     */
    public function update(Request $request, AnimalType $animalType): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255|unique:animal_types,title,'.$animalType->id,
            'tiervermittlung_species' => ['nullable', Rule::enum(TiervermittlungSpecies::class)],
            'icon' => ['nullable', Rule::enum(AnimalTypeIcon::class)],
        ]);

        $animalType->update($validated);

        return response()->json([
            'message' => 'Tierart erfolgreich aktualisiert.',
            'data' => new AnimalTypeResource($animalType),
        ]);
    }

    /**
     * Return distinct trait suggestion values for all animals of this type.
     */
    public function traitSuggestions(AnimalType $animalType): JsonResponse
    {
        return response()->json([
            'compatibilities' => AnimalTraitService::suggestions($animalType->id, 'compatibility'),
            'personality_traits' => AnimalTraitService::suggestions($animalType->id, 'personality_trait'),
        ]);
    }

    /**
     * Remove the specified animal type.
     */
    public function destroy(AnimalType $animalType): JsonResponse
    {
        // Animals, and with them adoptions and their Case Files, would be
        // deleted along with the type.
        if ($animalType->animals()->exists()) {
            return response()->json([
                'message' => 'Diese Tierart kann nicht gelöscht werden, da ihr noch Tiere zugeordnet sind.',
            ], 422);
        }

        try {
            $animalType->delete();
        } catch (QueryException) {
            return response()->json([
                'message' => 'Diese Tierart kann nicht gelöscht werden, da ihr noch Tiere oder Vorkontrollen zugeordnet sind.',
            ], 422);
        }

        return response()->json([
            'message' => 'Tierart erfolgreich gelöscht.',
        ]);
    }
}
