<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HomeBlockResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'key' => $this->block_key,
            'type' => $this->type,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'settings' => $this->settings,
            'products' => ProductResource::collection($this->whenLoaded('products')),
        ];
    }
}
