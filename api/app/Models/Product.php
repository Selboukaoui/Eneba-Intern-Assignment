<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug', 'description', 'genre', 'publisher', 'cover_image_url', 'release_date', 'popularity_score'])]
class Product extends Model
{
    protected function casts(): array
    {
        return [
            'release_date' => 'date',
            'popularity_score' => 'integer',
        ];
    }

    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class);
    }

    public function homeBlocks(): BelongsToMany
    {
        return $this->belongsToMany(HomeBlock::class, 'home_block_products')
            ->withPivot('sort_order')
            ->withTimestamps();
    }
}
