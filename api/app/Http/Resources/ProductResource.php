<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'genre' => $this->genre,
            'publisher' => $this->publisher,
            'cover_image_url' => $this->cover_image_url,
            'release_date' => $this->release_date?->toDateString(),
            'popularity_score' => $this->popularity_score,
            'minimum_price' => $this->whenLoaded('offers', fn ($offers) => $offers->min('price')),
            'offers_count' => $this->whenLoaded('offers', fn ($offers) => $offers->count()),
            'cheapest_offer' => $this->whenLoaded('offers', function ($offers) {
                $offer = $offers->sortBy('price')->first();

                return $offer ? new OfferResource($offer) : null;
            }),
            'offers' => OfferResource::collection($this->whenLoaded('offers')),
        ];
    }
}
