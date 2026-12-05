<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['block_key', 'type', 'title', 'subtitle', 'settings', 'sort_order', 'is_active'])]
class HomeBlock extends Model
{
    protected function casts(): array
    {
        return [
            'settings' => 'array',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'home_block_products')
            ->withPivot('sort_order')
            ->withTimestamps();
    }
}
