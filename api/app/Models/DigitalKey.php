<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['offer_id', 'encrypted_key', 'key_hash', 'status', 'reservation_token', 'reserved_until', 'order_item_id', 'sold_at'])]
#[Hidden(['encrypted_key', 'key_hash'])]
class DigitalKey extends Model
{
    protected $table = 'keys';

    protected function casts(): array
    {
        return [
            'encrypted_key' => 'encrypted',
            'reserved_until' => 'datetime',
            'sold_at' => 'datetime',
        ];
    }

    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }
}
