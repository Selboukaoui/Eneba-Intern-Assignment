<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Offer;
use App\Models\User;
use App\Support\Money;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CartController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($this->cartResponse($this->authenticatedUser($request)));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'offer_id' => ['required', 'integer', 'exists:offers,id'],
            'quantity' => ['sometimes', 'integer', 'min:1', 'max:99'],
        ]);
        $user = $this->authenticatedUser($request);
        $quantity = $validated['quantity'] ?? 1;

        DB::transaction(function () use ($validated, $user, $quantity): void {
            $offer = Offer::query()
                ->whereKey($validated['offer_id'])
                ->where('is_active', true)
                ->lockForUpdate()
                ->first();

            if (! $offer) {
                throw ValidationException::withMessages([
                    'offer_id' => 'This offer is no longer available.',
                ]);
            }

            $cartItem = $user->cartItems()
                ->where('offer_id', $offer->id)
                ->lockForUpdate()
                ->first();
            $updatedQuantity = ($cartItem?->quantity ?? 0) + $quantity;

            if ($updatedQuantity > 99) {
                throw ValidationException::withMessages([
                    'quantity' => 'A cart item cannot exceed 99 units.',
                ]);
            }

            $availableQuantity = $offer->availableKeys()->count();

            if ($updatedQuantity > $availableQuantity) {
                throw ValidationException::withMessages([
                    'quantity' => "Your cart quantity cannot exceed the {$availableQuantity} keys currently available for this offer.",
                ]);
            }

            if ($cartItem) {
                $cartItem->quantity = $updatedQuantity;
                $cartItem->save();

                return;
            }

            $user->cartItems()->create([
                'offer_id' => $offer->id,
                'quantity' => $quantity,
            ]);
        });

        return response()->json($this->cartResponse($user));
    }

    public function destroy(Request $request, CartItem $cartItem): JsonResponse
    {
        $user = $this->authenticatedUser($request);
        $deleted = $user->cartItems()->whereKey($cartItem->getKey())->delete();

        abort_if($deleted === 0, 404);

        return response()->json($this->cartResponse($user));
    }

    private function authenticatedUser(Request $request): User
    {
        $user = $request->user();

        abort_unless($user instanceof User, 401);

        return $user;
    }

    /**
     * @return array{
     *     data: list<array<string, mixed>>,
     *     totals: array{item_count: int, currencies: list<array{currency: string, item_count: int, subtotal: string, total: string}>}
     * }
     */
    private function cartResponse(User $user): array
    {
        $cartItems = $user->cartItems()
            ->with([
                'offer' => fn ($offer) => $offer
                    ->withCount(['availableKeys as available_keys'])
                    ->with(['product', 'seller']),
            ])
            ->orderBy('id')
            ->get();
        $currencyTotals = [];
        $items = [];

        foreach ($cartItems as $cartItem) {
            $offer = $cartItem->offer;
            $unitPriceCents = Money::toCents((string) $offer->price);
            $availableQuantity = (int) $offer->available_keys;
            $isAvailable = $offer->is_active && $availableQuantity >= $cartItem->quantity;
            $lineTotal = $isAvailable
                ? Money::formatCents($unitPriceCents * $cartItem->quantity)
                : null;

            $items[] = [
                'id' => $cartItem->id,
                'offer_id' => $offer->id,
                'quantity' => $cartItem->quantity,
                'available_quantity' => $availableQuantity,
                'unit_price' => (string) $offer->price,
                'line_total' => $lineTotal,
                'is_available' => $isAvailable,
                'currency' => $offer->currency,
                'offer' => [
                    'is_active' => $offer->is_active,
                    'platform' => $offer->platform,
                    'region' => $offer->region,
                    'seller' => [
                        'name' => $offer->seller->name,
                        'rating' => (float) $offer->seller->rating,
                    ],
                ],
                'product' => [
                    'id' => $offer->product->id,
                    'name' => $offer->product->name,
                    'slug' => $offer->product->slug,
                    'genre' => $offer->product->genre,
                    'cover_image_url' => $offer->product->cover_image_url,
                ],
            ];

            if ($isAvailable) {
                $currency = $offer->currency;
                $currencyTotals[$currency] ??= ['item_count' => 0, 'subtotal_cents' => 0];
                $currencyTotals[$currency]['item_count'] += $cartItem->quantity;
                $currencyTotals[$currency]['subtotal_cents'] += $unitPriceCents * $cartItem->quantity;
            }
        }

        ksort($currencyTotals);
        $totals = [];

        foreach ($currencyTotals as $currency => $amounts) {
            $subtotal = Money::formatCents($amounts['subtotal_cents']);
            $totals[] = [
                'currency' => $currency,
                'item_count' => $amounts['item_count'],
                'subtotal' => $subtotal,
                'total' => $subtotal,
            ];
        }

        return [
            'data' => $items,
            'totals' => [
                'item_count' => $cartItems->sum('quantity'),
                'currencies' => $totals,
            ],
        ];
    }
}
