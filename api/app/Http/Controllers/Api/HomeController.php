<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\HomeBlockResource;
use App\Models\HomeBlock;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class HomeController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $blocks = HomeBlock::query()
            ->where('is_active', true)
            ->with([
                'products' => function (BelongsToMany $query): void {
                    $query
                        ->whereHas('offers', fn (Builder $offers) => $offers->where('is_active', true))
                        ->with([
                            'offers' => fn (HasMany $offers) => $offers
                                ->where('is_active', true)
                                ->with('seller')
                                ->withCount(['availableKeys as available_keys'])
                                ->orderBy('price'),
                        ])
                        ->orderBy('home_block_products.sort_order');
                },
            ])
            ->orderBy('sort_order')
            ->get();

        return HomeBlockResource::collection($blocks);
    }
}
