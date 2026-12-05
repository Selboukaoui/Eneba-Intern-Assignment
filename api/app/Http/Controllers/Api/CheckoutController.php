<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\CartItem;
use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Order;
use App\Models\User;
use App\Services\SimulatedPaymentProcessor;
use App\Support\Money;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function store(Request $request, SimulatedPaymentProcessor $paymentProcessor): JsonResponse
    {
        $validated = Validator::make(
            ['idempotency_key' => $request->header('Idempotency-Key')],
            ['idempotency_key' => ['required', 'string', 'max:100']]
        )->validate();
        $user = $this->authenticatedUser($request);
        $idempotencyKey = $validated['idempotency_key'];
        $result = DB::transaction(function () use ($idempotencyKey, $paymentProcessor, $user): array {
            $lockedUser = User::query()->lockForUpdate()->findOrFail($user->id);
            $existingOrder = Order::query()
                ->where('user_id', $lockedUser->id)
                ->where('idempotency_key', $idempotencyKey)
                ->with(['items.keys' => fn (HasMany $query) => $query->where('status', 'sold')])
                ->first();

            if ($existingOrder) {
                return ['order' => $existingOrder, 'replayed' => true];
            }

            $cartItems = $lockedUser->cartItems()
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Your cart is empty.',
                ]);
            }

            $offerIds = $cartItems->pluck('offer_id')->unique()->sort()->values();
            $offers = Offer::query()
                ->with(['product', 'seller'])
                ->whereIn('id', $offerIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($offers->count() !== $offerIds->count()) {
                throw ValidationException::withMessages([
                    'cart' => 'One or more offers are no longer available.',
                ]);
            }

            foreach ($offers as $offer) {
                if (! $offer->is_active) {
                    throw ValidationException::withMessages([
                        'cart' => 'One or more offers are no longer available.',
                    ]);
                }
            }

            $currencies = $offers->pluck('currency')->unique()->values();

            if ($currencies->count() !== 1) {
                throw ValidationException::withMessages([
                    'cart' => 'Checkout requires all cart items to use the same currency.',
                ]);
            }

            $currency = $currencies->first();
            $totalCents = 0;

            foreach ($cartItems as $cartItem) {
                $offer = $offers->get($cartItem->offer_id);
                $unitPriceCents = Money::toCents((string) $offer->price);

                if ($unitPriceCents <= 0) {
                    throw ValidationException::withMessages([
                        'cart' => 'One or more offers have an invalid price.',
                    ]);
                }

                $totalCents += $unitPriceCents * $cartItem->quantity;
            }

            $order = $lockedUser->orders()->create([
                'status' => 'pending',
                'idempotency_key' => $idempotencyKey,
                'total' => Money::formatCents($totalCents),
                'currency' => $currency,
            ]);
            $reservedKeys = collect();

            foreach ($cartItems as $cartItem) {
                $offer = $offers->get($cartItem->offer_id);
                $orderItem = $order->items()->create([
                    'offer_id' => $offer->id,
                    'product_name' => $offer->product->name,
                    'seller_name' => $offer->seller->name,
                    'platform' => $offer->platform,
                    'region' => $offer->region,
                    'unit_price' => (string) $offer->price,
                    'quantity' => $cartItem->quantity,
                ]);
                $now = now();
                $keysQuery = DigitalKey::query()
                    ->where('offer_id', $offer->id)
                    ->where(function (Builder $query) use ($now): void {
                        $query
                            ->where('status', 'available')
                            ->orWhere(function (Builder $query) use ($now): void {
                                $query
                                    ->where('status', 'reserved')
                                    ->whereNotNull('reserved_until')
                                    ->where('reserved_until', '<=', $now);
                            });
                    })
                    ->orderBy('id')
                    ->limit($cartItem->quantity);

                if (DB::getDriverName() === 'pgsql') {
                    $keysQuery->lock('FOR UPDATE SKIP LOCKED');
                } else {
                    $keysQuery->lockForUpdate();
                }

                $keys = $keysQuery->get();

                if ($keys->count() !== $cartItem->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => 'There are not enough digital keys available for one or more offers.',
                    ]);
                }

                $reservationToken = (string) Str::uuid();
                $reservedUntil = $now->copy()->addMinutes(10);

                foreach ($keys as $key) {
                    $key->status = 'reserved';
                    $key->reservation_token = $reservationToken;
                    $key->reserved_until = $reservedUntil;
                    $key->order_item_id = $orderItem->id;
                    $key->save();
                }

                $reservedKeys = $reservedKeys->merge($keys);
            }

            $order->payment_reference = $paymentProcessor->charge();
            $order->status = 'paid';
            $order->paid_at = now();
            $order->save();

            foreach ($reservedKeys as $key) {
                $key->status = 'sold';
                $key->reservation_token = null;
                $key->reserved_until = null;
                $key->sold_at = $order->paid_at;
                $key->save();
            }

            CartItem::query()
                ->where('user_id', $lockedUser->id)
                ->whereIn('id', $cartItems->modelKeys())
                ->delete();

            return ['order' => $order->load(['items.keys' => fn (HasMany $query) => $query->where('status', 'sold')]), 'replayed' => false];
        }, 3);

        return (new OrderResource($result['order']))
            ->response()
            ->setStatusCode($result['replayed'] ? 200 : 201);
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $this->authenticatedUser($request);
        $orders = $user->orders()
            ->with(['items.keys' => fn (HasMany $query) => $query->where('status', 'sold')])
            ->orderByDesc('created_at')
            ->paginate(20);

        return OrderResource::collection($orders);
    }

    private function authenticatedUser(Request $request): User
    {
        $user = $request->user();

        abort_unless($user instanceof User, 401);

        return $user;
    }
}
