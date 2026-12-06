<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['product_id', 'seller_id', 'platform', 'region', 'price', 'original_price', 'currency', 'is_active'])]
class Offer extends Model
{
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'original_price' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(Seller::class);
    }

    public function keys(): HasMany
    {
        return $this->hasMany(DigitalKey::class);
    }

    public function availableKeys(): HasMany
    {
        $now = now();

        return $this->keys()->where(function (Builder $query) use ($now): void {
            $query
                ->where('status', 'available')
                ->orWhere(function (Builder $query) use ($now): void {
                    $query
                        ->where('status', 'reserved')
                        ->whereNotNull('reserved_until')
                        ->where('reserved_until', '<=', $now);
                });
        });
    }

    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
