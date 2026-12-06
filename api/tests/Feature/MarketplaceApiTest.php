<?php

use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\PersonalAccessToken;

uses(RefreshDatabase::class);

test('users can register, access their profile, and revoke their token', function () {
    $registration = $this->postJson('/api/auth/register', [
        'name' => 'Marketplace User',
        'email' => 'marketplace@example.test',
        'password' => 'safe-password',
        'password_confirmation' => 'safe-password',
    ])->assertCreated();

    $token = $registration->json('token');

    $this->withToken($token)
        ->getJson('/api/auth/me')
        ->assertOk()
        ->assertJsonPath('user.email', 'marketplace@example.test');

    $this->withToken($token)
        ->postJson('/api/auth/logout')
        ->assertOk();

    expect(PersonalAccessToken::query()->exists())->toBeFalse();

    $this->app['auth']->forgetGuards();

    $this->withToken($token)
        ->getJson('/api/auth/me')
        ->assertUnauthorized();
});

test('users can log in with their password', function () {
    User::factory()->create([
        'email' => 'login@example.test',
        'password' => 'safe-password',
    ]);

    $this->postJson('/api/auth/login', [
        'email' => 'login@example.test',
        'password' => 'safe-password',
    ])
        ->assertOk()
        ->assertJsonPath('user.email', 'login@example.test')
        ->assertJsonStructure(['token']);
});

test('homepage blocks and product catalog are served from seeded database content', function () {
    $this->seed();

    $this->getJson('/api/home')
        ->assertOk()
        ->assertJsonCount(6, 'data')
        ->assertJsonPath('data.0.key', 'hero-banner')
        ->assertJsonPath('data.0.type', 'banner')
        ->assertJsonPath('data.0.settings.image_url', '/covers/gta.png');

    $this->getJson('/api/products?q=Astral&platform=PC')
        ->assertOk()
        ->assertJsonPath('data.0.slug', 'gta-vi')
        ->assertJsonStructure([
            'data' => [
                0 => ['minimum_price', 'offers_count'],
            ],
        ]);

    $this->getJson('/api/products/gta-vi')
        ->assertOk()
        ->assertJsonPath('data.offers_count', 3)
        ->assertJsonStructure([
            'data' => [
                'cheapest_offer' => [
                    'seller' => ['name'],
                ],
            ],
        ]);
});

test('cart endpoints require authentication', function () {
    $this->getJson('/api/cart')->assertUnauthorized();
    $this->postJson('/api/cart/items', ['offer_id' => 1])->assertUnauthorized();
    $this->postJson('/api/checkout')->assertUnauthorized();
    $this->getJson('/api/orders')->assertUnauthorized();
});

test('users can add offers, fetch cart totals, and remove cart items', function () {
    $this->seed();
    $user = User::factory()->create();
    $offer = Offer::query()->firstOrFail();

    $this->actingAs($user, 'sanctum')
        ->postJson('/api/cart/items', ['offer_id' => $offer->id, 'quantity' => 2])
        ->assertOk()
        ->assertJsonPath('data.0.quantity', 2)
        ->assertJsonPath('data.0.line_total', '105.98')
        ->assertJsonPath('totals.item_count', 2)
        ->assertJsonPath('totals.currencies.0.total', '105.98');

    $cart = $this->postJson('/api/cart/items', ['offer_id' => $offer->id])
        ->assertOk()
        ->assertJsonPath('data.0.quantity', 3)
        ->assertJsonPath('data.0.line_total', '158.97');

    $this->getJson('/api/cart')
        ->assertOk()
        ->assertJsonPath('data.0.offer.seller.name', 'PixelPort')
        ->assertJsonPath('data.0.product.slug', 'gta-vi');

    $this->deleteJson('/api/cart/items/'.$cart->json('data.0.id'))
        ->assertOk()
        ->assertJsonCount(0, 'data')
        ->assertJsonPath('totals.item_count', 0)
        ->assertJsonPath('totals.currencies', []);
});

test('offer stock is exposed and cart quantities cannot exceed available keys', function () {
    $this->seed();
    $user = User::factory()->create();
    $offer = Offer::query()->with('product')->firstOrFail();
    $availableKeys = $offer->availableKeys()->count();

    $this->assertGreaterThan(0, $availableKeys);

    $this->getJson('/api/products/'.$offer->product->slug)
        ->assertOk()
        ->assertJsonFragment([
            'id' => $offer->id,
            'available_keys' => $availableKeys,
        ]);

    $this->actingAs($user, 'sanctum')
        ->postJson('/api/cart/items', [
            'offer_id' => $offer->id,
            'quantity' => $availableKeys,
        ])
        ->assertOk()
        ->assertJsonPath('data.0.available_quantity', $availableKeys)
        ->assertJsonPath('data.0.is_available', true);

    $this->postJson('/api/cart/items', ['offer_id' => $offer->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('quantity');
});

test('sold out offers cannot be added to cart and report zero available keys', function () {
    $this->seed();
    $user = User::factory()->create();
    $offer = Offer::query()->with('product')->firstOrFail();
    $offer->keys()->update(['status' => 'sold']);

    $this->getJson('/api/products/'.$offer->product->slug)
        ->assertOk()
        ->assertJsonFragment([
            'id' => $offer->id,
            'available_keys' => 0,
        ]);

    $this->actingAs($user, 'sanctum')
        ->postJson('/api/cart/items', ['offer_id' => $offer->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('quantity');
});

test('inactive offers cannot be added to a cart', function () {
    $this->seed();
    $user = User::factory()->create();
    $offer = Offer::query()->firstOrFail();
    $offer->update(['is_active' => false]);

    $this->actingAs($user, 'sanctum')
        ->postJson('/api/cart/items', ['offer_id' => $offer->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('offer_id');
});

test('checkout delivers keys once and replays idempotent requests', function () {
    $this->seed();
    $user = User::factory()->create();
    $offer = Offer::query()->firstOrFail();
    $user->cartItems()->create([
        'offer_id' => $offer->id,
        'quantity' => 2,
    ]);
    $headers = ['Idempotency-Key' => 'checkout-test-001'];

    $firstResponse = $this->actingAs($user, 'sanctum')
        ->withHeaders($headers)
        ->postJson('/api/checkout')
        ->assertCreated()
        ->assertJsonPath('data.status', 'paid')
        ->assertJsonPath('data.total', '105.98')
        ->assertJsonStructure([
            'data' => [
                'payment_reference',
                'items' => [
                    0 => [
                        'keys' => [
                            0 => ['id', 'value'],
                        ],
                    ],
                ],
            ],
        ])
        ->assertJsonCount(2, 'data.items.0.keys');

    $orderId = $firstResponse->json('data.id');

    $this->withHeaders($headers)
        ->postJson('/api/checkout')
        ->assertOk()
        ->assertJsonPath('data.id', $orderId);

    $this->getJson('/api/orders')
        ->assertOk()
        ->assertJsonPath('data.0.id', $orderId)
        ->assertJsonCount(2, 'data.0.items.0.keys');

    $this->assertDatabaseCount('orders', 1);
    $this->assertDatabaseCount('cart_items', 0);
    expect(DigitalKey::query()->where('status', 'sold')->count())->toBe(2);
});

test('checkout rolls back the order and preserves the cart when key stock is insufficient', function () {
    $this->seed();
    $user = User::factory()->create();
    $offer = Offer::query()->firstOrFail();
    $user->cartItems()->create([
        'offer_id' => $offer->id,
        'quantity' => 4,
    ]);

    $this->actingAs($user, 'sanctum')
        ->withHeader('Idempotency-Key', 'checkout-stock-short')
        ->postJson('/api/checkout')
        ->assertUnprocessable()
        ->assertJsonValidationErrors('cart');

    $this->assertDatabaseCount('orders', 0);
    $this->assertDatabaseCount('cart_items', 1);
    expect(DigitalKey::query()->where('offer_id', $offer->id)->where('status', 'available')->count())->toBe(3);
});

test('checkout requires an idempotency key', function () {
    $user = User::factory()->create();

    $this->actingAs($user, 'sanctum')
        ->postJson('/api/checkout')
        ->assertUnprocessable()
        ->assertJsonValidationErrors('idempotency_key');
});
