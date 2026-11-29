<?php

namespace Taily\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AnimalTypeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->resource->id,
            'title' => $this->resource->title,
            'tiervermittlung_species' => $this->resource->tiervermittlung_species?->value,
            'icon' => $this->resource->icon?->value,
            'created_at' => $this->resource->created_at,
            'updated_at' => $this->resource->updated_at,
            // Only in the list view, see AnimalType::scopeWithListCounts.
            'counts' => $this->when(
                array_key_exists('animals_count', $this->resource->getAttributes()),
                fn () => [
                    'animals' => $this->resource->animals_count,
                    'not_adopted_animals' => $this->resource->not_adopted_animals_count,
                ],
            ),
        ];
    }
}
