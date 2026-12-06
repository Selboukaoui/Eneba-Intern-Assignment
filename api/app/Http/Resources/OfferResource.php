<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OfferResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'platform' => $this->platform,
            'region' => $this->region,
            'price' => (float) $this->price,
            'original_price' => $this->original_price === null ? null : (float) $this->original_price,
            'currency' => $this->currency,
            'is_deal' => $this->original_price !== null && (float) $this->original_price > (float) $this->price,
            'available_keys' => (int) $this->available_keys,
            'seller' => $this->whenLoaded('seller', fn () => [
                'id' => $this->seller->id,
                'name' => $this->seller->name,
                'slug' => $this->seller->slug,
                'rating' => (float) $this->seller->rating,
            ]),
        ];
    }
}
