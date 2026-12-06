<?php

namespace Database\Seeders;

use App\Models\DigitalKey;
use App\Models\HomeBlock;
use App\Models\Offer;
use App\Models\Product;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'test@example.com'],
            ['name' => 'Test User', 'password' => 'password']
        );

        $sellerData = [
            ['name' => 'PixelPort', 'rating' => 4.92],
            ['name' => 'GameHaven', 'rating' => 4.81],
            ['name' => 'ArcadeVault', 'rating' => 4.76],
            ['name' => 'NovaKeys', 'rating' => 4.88],
            ['name' => 'LootLane', 'rating' => 4.69],
        ];

        $sellers = [];

        foreach ($sellerData as $seller) {
            $sellers[] = Seller::updateOrCreate(
                ['slug' => Str::slug($seller['name'])],
                $seller
            );
        }

        $gameData = [
            ['name' => 'GTA VI', 'genre' => 'Action RPG', 'publisher' => 'Orbit Forge', 'release_date' => '2026-03-12', 'popularity_score' => 98, 'base_price_cents' => 5999],
            ['name' => 'Neon Vanguard', 'genre' => 'Shooter', 'publisher' => 'Brightline Studio', 'release_date' => '2025-11-04', 'popularity_score' => 94, 'base_price_cents' => 4999],
            ['name' => 'Emberfall Chronicles', 'genre' => 'RPG', 'publisher' => 'Cinder Vale', 'release_date' => '2026-06-18', 'popularity_score' => 91, 'base_price_cents' => 6999],
            ['name' => 'Circuit Breakers', 'genre' => 'Racing', 'publisher' => 'Overdrive Works', 'release_date' => '2025-08-22', 'popularity_score' => 86, 'base_price_cents' => 3999],
            ['name' => 'Mythic Tides', 'genre' => 'Adventure', 'publisher' => 'Blue Lantern Games', 'release_date' => '2026-10-02', 'popularity_score' => 89, 'base_price_cents' => 5499],
            ['name' => 'Shadow Circuit', 'genre' => 'Stealth', 'publisher' => 'Night Signal', 'release_date' => '2025-05-16', 'popularity_score' => 78, 'base_price_cents' => 2999],
            ['name' => 'Ironbound Realms', 'genre' => 'Strategy', 'publisher' => 'Stonebridge Interactive', 'release_date' => '2026-01-27', 'popularity_score' => 83, 'base_price_cents' => 4499],
            ['name' => 'Starforge Odyssey', 'genre' => 'Open World', 'publisher' => 'Far Orbit', 'release_date' => '2026-08-09', 'popularity_score' => 96, 'base_price_cents' => 6499],
            ['name' => 'Frostline Protocol', 'genre' => 'Survival', 'publisher' => 'Northstar Works', 'release_date' => '2025-12-11', 'popularity_score' => 81, 'base_price_cents' => 3599],
            ['name' => 'Verdant Frontier', 'genre' => 'Simulation', 'publisher' => 'Wildwood Digital', 'release_date' => '2026-09-14', 'popularity_score' => 77, 'base_price_cents' => 4299],
            ['name' => 'Rift Racers', 'genre' => 'Racing', 'publisher' => 'Overdrive Works', 'release_date' => '2025-03-08', 'popularity_score' => 72, 'base_price_cents' => 2499],
            ['name' => 'Hollow Crown', 'genre' => 'Action RPG', 'publisher' => 'Cinder Vale', 'release_date' => '2026-04-21', 'popularity_score' => 88, 'base_price_cents' => 5199],
            ['name' => 'Skyward Echoes', 'genre' => 'Adventure', 'publisher' => 'Blue Lantern Games', 'release_date' => '2025-09-30', 'popularity_score' => 75, 'base_price_cents' => 3299],
            ['name' => 'Arcane Arena', 'genre' => 'Fighting', 'publisher' => 'Brightline Studio', 'release_date' => '2026-07-07', 'popularity_score' => 84, 'base_price_cents' => 3899],
            ['name' => 'Dust and Data', 'genre' => 'Puzzle', 'publisher' => 'Night Signal', 'release_date' => '2025-06-03', 'popularity_score' => 68, 'base_price_cents' => 1999],
            ['name' => 'Moonfall Tactics', 'genre' => 'Strategy', 'publisher' => 'Stonebridge Interactive', 'release_date' => '2026-11-16', 'popularity_score' => 90, 'base_price_cents' => 4599],
            ['name' => 'Wildcard Legends', 'genre' => 'Sports', 'publisher' => 'Wildwood Digital', 'release_date' => '2025-10-19', 'popularity_score' => 73, 'base_price_cents' => 3499],
            ['name' => 'Titan Harbor', 'genre' => 'Simulation', 'publisher' => 'Orbit Forge', 'release_date' => '2026-02-05', 'popularity_score' => 80, 'base_price_cents' => 4199],
            ['name' => 'Pixel Warden', 'genre' => 'Platformer', 'publisher' => 'Far Orbit', 'release_date' => '2025-04-13', 'popularity_score' => 70, 'base_price_cents' => 2299],
            ['name' => 'Nova Strike', 'genre' => 'Shooter', 'publisher' => 'Northstar Works', 'release_date' => '2026-05-25', 'popularity_score' => 87, 'base_price_cents' => 4799],
        ];

        $products = [];
        $dealSlugs = [];
        $covers = [
            'gta-vi'          => '/covers/1.png',
            'starforge-odyssey'    => '/covers/2.png',
            'neon-vanguard'        => '/covers/3.png',
            'emberfall-chronicles' => '/covers/4.png',
            'moonfall-tactics'     => '/covers/5.png',
            'mythic-tides'         => '/covers/6.png',
            'none'         => '/covers/11.png',

        ];
        foreach ($gameData as $gameIndex => $game) {
            $slug = Str::slug($game['name']);
            $product = Product::updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $game['name'],
                    'description' => $game['name'].' is a demo '.$game['genre'].' game for the Eneba-style marketplace.',
                    'genre' => $game['genre'],
                    'publisher' => $game['publisher'],
                    'release_date' => $game['release_date'],
                    'popularity_score' => $game['popularity_score'],
                    'cover_image_url' => $covers[$slug] ?? $covers['none'] ,
                ]
            );
            $products[$slug] = $product;

            if ($gameIndex % 4 === 0) {
                $dealSlugs[] = $slug;
            }

            foreach ([0, 1, 2] as $offerIndex) {
                $seller = $sellers[($gameIndex + $offerIndex) % count($sellers)];
                $priceCents = $game['base_price_cents'] + ($offerIndex * 325);
                $hasDeal = $gameIndex % 4 === 0 && $offerIndex === 0;
                $price = number_format(($priceCents - ($hasDeal ? 700 : 0)) / 100, 2, '.', '');

                $offer = Offer::updateOrCreate(
                    [
                        'product_id' => $product->id,
                        'seller_id' => $seller->id,
                        'platform' => 'PC',
                        'region' => 'Global',
                        'currency' => 'EUR',
                    ],
                    [
                        'price' => $price,
                        'original_price' => $hasDeal
                            ? number_format($priceCents / 100, 2, '.', '')
                            : null,
                        'is_active' => true,
                    ]
                );

                foreach ([1, 2, 3] as $keyNumber) {
                    $keyMaterial = $slug.':'.$seller->slug.':'.$keyNumber;
                    $keyValue = 'DEMO-'
                        .strtoupper(substr(hash('sha256', 'first:'.$keyMaterial), 0, 4))
                        .'-'
                        .strtoupper(substr(hash('sha256', 'second:'.$keyMaterial), 0, 4));

                    DigitalKey::firstOrCreate(
                        ['key_hash' => hash('sha256', $keyValue)],
                        [
                            'offer_id' => $offer->id,
                            'encrypted_key' => $keyValue,
                            'status' => 'available',
                        ]
                    );
                }
            }
        }

        $blocks = [
            'hero-banner' => [
                'type' => 'banner',
                'title' => 'Big worlds. Smaller prices.',
                'subtitle' => 'Discover your next favorite game, compare offers from different sellers and get more gaming for your money.',
                'settings' => [
                    'eyebrow' => 'Your gaming marketplace',
                    'image_url' => '/covers/gta.png',
                    'image_alt' => 'Grand Theft Auto VI key art',
                    'cta_label' => 'Explore the store',
                    'cta_url' => '/store',
                    'secondary_label' => 'Browse deals',
                    'secondary_url' => '/store?sort=price_asc',
                    'highlights' => [
                        ['icon' => 'shield', 'label' => 'Trusted sellers'],
                        ['icon' => 'trend', 'label' => 'Competitive prices'],
                        ['icon' => 'percent', 'label' => 'Compare offers'],
                    ],
                ],
                'sort_order' => 0,
            ],
            'deal-radar' => [
                'type' => 'promo',
                'title' => 'Get more games for your money.',
                'subtitle' => 'Compare available offers and find better prices before making your purchase.',
                'settings' => [
                    'eyebrow' => 'The deal radar',
                    'cta_label' => 'Explore deals',
                    'cta_url' => '/store?sort=price_asc',
                ],
                'sort_order' => 1,
            ],
            'featured-games' => [
                'type' => 'featured',
                'title' => 'Featured games',
                'subtitle' => 'Hand-picked adventures to jump into next.',
                'settings' => ['limit' => 8],
                'sort_order' => 1,
            ],
            'bestsellers' => [
                'type' => 'bestsellers',
                'title' => 'Bestsellers',
                'subtitle' => 'Popular picks from the community.',
                'settings' => ['limit' => 8, 'sort_by' => 'popularity_score'],
                'sort_order' => 2,
            ],
            'deals' => [
                'type' => 'deals',
                'title' => 'Deals',
                'subtitle' => 'Great games at lower prices.',
                'settings' => ['limit' => 8, 'requires_discount' => true],
                'sort_order' => 3,
            ],
            'new-releases' => [
                'type' => 'new_releases',
                'title' => 'New releases',
                'subtitle' => 'Fresh additions to the catalog.',
                'settings' => ['limit' => 8, 'sort_by' => 'release_date'],
                'sort_order' => 4,
            ],
        ];

        foreach ($blocks as $blockKey => $attributes) {
            $block = HomeBlock::updateOrCreate(
                ['block_key' => $blockKey],
                $attributes + ['is_active' => true]
            );

            $slugs = match ($blockKey) {
                'hero-banner', 'deal-radar' => [],
                'featured-games', 'bestsellers' => $this->popularSlugs($products),
                'deals' => $dealSlugs,
                'new-releases' => $this->newReleaseSlugs($products),
            };

            $productSync = [];

            foreach ($slugs as $sortOrder => $slug) {
                $productSync[$products[$slug]->id] = ['sort_order' => $sortOrder];
            }

            $block->products()->sync($productSync);
        }
    }

    /**
     * @param  array<string, Product>  $products
     * @return list<string>
     */
    private function popularSlugs(array $products): array
    {
        $slugs = array_keys($products);
        usort($slugs, fn (string $left, string $right) => $products[$right]->popularity_score <=> $products[$left]->popularity_score);

        return array_slice($slugs, 0, 8);
    }

    /**
     * @param  array<string, Product>  $products
     * @return list<string>
     */
    private function newReleaseSlugs(array $products): array
    {
        $slugs = array_keys($products);
        usort($slugs, fn (string $left, string $right) => $products[$right]->release_date <=> $products[$left]->release_date);

        return array_slice($slugs, 0, 8);
    }
}
