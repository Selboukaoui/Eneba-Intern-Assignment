<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Offer;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class CatalogController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'q' => ['sometimes', 'nullable', 'string', 'max:100'],
            'platform' => ['sometimes', 'nullable', 'string', 'max:50'],
            'region' => ['sometimes', 'nullable', 'string', 'max:50'],
            'min_price' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'max_price' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'sort' => ['sometimes', 'nullable', 'in:relevance,price_asc,price_desc,newest,popular'],
            'per_page' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:48'],
        ]);

        $search = trim($filters['q'] ?? '');
        $offerFilters = $this->offerFilters($filters);
        $products = Product::query()
            ->whereHas('offers', $offerFilters)
            ->withMin(['offers as minimum_price' => $offerFilters], 'price')
            ->with([
                'offers' => function (HasMany $query) use ($offerFilters): void {
                    $offerFilters($query);
                    $query
                        ->with('seller')
                        ->withCount(['availableKeys as available_keys'])
                        ->orderBy('price');
                },
            ]);

        if ($search !== '') {
            $this->applySearch($products, $search);
        }

        $sort = $filters['sort'] ?? ($search === '' ? 'popular' : 'relevance');

        match ($sort) {
            'price_asc' => $products->orderBy('minimum_price'),
            'price_desc' => $products->orderByDesc('minimum_price'),
            'newest' => $products->orderByDesc('release_date'),
            'relevance' => $search !== '' && DB::getDriverName() === 'pgsql'
                ? $products->orderByRaw('similarity(products.name, ?) DESC', [$search])
                : $products->orderByDesc('popularity_score'),
            default => $products->orderByDesc('popularity_score'),
        };

        $paginator = $products->paginate($filters['per_page'] ?? 12)->withQueryString();
        $activeOffers = Offer::query()->where('is_active', true);

        return ProductResource::collection($paginator)->additional([
            'filters' => [
                'platforms' => (clone $activeOffers)->distinct()->orderBy('platform')->pluck('platform')->values(),
                'regions' => (clone $activeOffers)->distinct()->orderBy('region')->pluck('region')->values(),
            ],
        ]);
    }

    public function show(string $slug): ProductResource
    {
        $product = Product::query()
            ->where('slug', $slug)
            ->with([
                'offers' => fn (HasMany $query) => $query
                    ->where('is_active', true)
                    ->with('seller')
                    ->withCount(['availableKeys as available_keys'])
                    ->orderBy('price'),
            ])
            ->firstOrFail();

        return new ProductResource($product);
    }

    public function suggestions(Request $request): AnonymousResourceCollection
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:2', 'max:80'],
        ]);
        $search = trim($validated['q']);
        $products = Product::query()
            ->whereHas('offers', fn (Builder $query) => $query->where('is_active', true))
            ->with([
                'offers' => fn (HasMany $query) => $query
                    ->where('is_active', true)
                    ->with('seller')
                    ->withCount(['availableKeys as available_keys'])
                    ->orderBy('price'),
            ]);

        $this->applySearch($products, $search);

        if (DB::getDriverName() === 'pgsql') {
            $products->orderByRaw('similarity(products.name, ?) DESC', [$search]);
        } else {
            $products->orderBy('name');
        }

        return ProductResource::collection($products->limit(8)->get());
    }

    private function offerFilters(array $filters): \Closure
    {
        return function (Builder|Relation $query) use ($filters): void {
            $query->where('is_active', true);

            foreach (['platform', 'region'] as $field) {
                if (! empty($filters[$field])) {
                    $query->where($field, $filters[$field]);
                }
            }

            if (isset($filters['min_price'])) {
                $query->where('price', '>=', $filters['min_price']);
            }

            if (isset($filters['max_price'])) {
                $query->where('price', '<=', $filters['max_price']);
            }
        };
    }

    private function applySearch(Builder $query, string $search): void
    {
        $query->where(function (Builder $query) use ($search): void {
            if (DB::getDriverName() === 'pgsql') {
                $query
                    ->whereRaw('products.name % ?', [$search])
                    ->orWhereRaw('products.name ILIKE ?', ['%'.$search.'%']);
            } else {
                $query->where('products.name', 'like', '%'.$search.'%');
            }
        });
    }
}
