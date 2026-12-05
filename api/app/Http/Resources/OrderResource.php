<?php

namespace App\Http\Resources;

use App\Models\DigitalKey;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'total' => (string) $this->total,
            'currency' => $this->currency,
            'payment_reference' => $this->payment_reference,
            'created_at' => $this->created_at?->toIso8601String(),
            'paid_at' => $this->paid_at?->toIso8601String(),
            'items' => $this->whenLoaded('items', fn ($items) => $items->map(
                fn (OrderItem $item) => [
                    'id' => $item->id,
                    'offer_id' => $item->offer_id,
                    'product_name' => $item->product_name,
                    'seller_name' => $item->seller_name,
                    'platform' => $item->platform,
                    'region' => $item->region,
                    'unit_price' => (string) $item->unit_price,
                    'quantity' => $item->quantity,
                    'keys' => $this->status === 'paid' && $item->relationLoaded('keys')
                        ? $item->keys->map(fn (DigitalKey $key) => [
                            'id' => $key->id,
                            'value' => $key->encrypted_key,
                        ])->values()
                        : [],
                ]
            )->values()),
        ];
    }
}
