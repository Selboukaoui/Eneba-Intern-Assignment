<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sellers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->decimal('rating', 3, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('genre')->nullable();
            $table->string('publisher')->nullable();
            $table->text('cover_image_url')->nullable();
            $table->date('release_date')->nullable();
            $table->unsignedInteger('popularity_score')->default(0);
            $table->timestamps();
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('CREATE INDEX products_name_trgm_idx ON products USING GIN (name gin_trgm_ops)');
        }

        Schema::create('offers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->foreignId('seller_id')->constrained()->restrictOnDelete();
            $table->string('platform');
            $table->string('region')->default('Global');
            $table->decimal('price', 10, 2);
            $table->decimal('original_price', 10, 2)->nullable();
            $table->char('currency', 3)->default('EUR');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(
                ['product_id', 'seller_id', 'platform', 'region', 'currency'],
                'offers_product_seller_platform_region_currency_unique'
            );
            $table->index(['product_id', 'platform', 'region', 'is_active', 'price']);
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('status')->default('pending');
            $table->string('idempotency_key', 100)->nullable();
            $table->decimal('total', 10, 2)->default(0);
            $table->char('currency', 3)->default('EUR');
            $table->string('payment_reference')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'idempotency_key']);
            $table->index(['user_id', 'status', 'created_at']);
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('offer_id')->nullable()->constrained()->nullOnDelete();
            $table->string('product_name');
            $table->string('seller_name');
            $table->string('platform');
            $table->string('region');
            $table->decimal('unit_price', 10, 2);
            $table->unsignedSmallInteger('quantity')->default(1);
            $table->timestamps();
        });

        Schema::create('keys', function (Blueprint $table) {
            $table->id();
            $table->foreignId('offer_id')->constrained()->restrictOnDelete();
            $table->text('encrypted_key');
            $table->char('key_hash', 64)->unique();
            $table->string('status')->default('available');
            $table->uuid('reservation_token')->nullable();
            $table->timestamp('reserved_until')->nullable();
            $table->foreignId('order_item_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamp('sold_at')->nullable();
            $table->timestamps();
            $table->index(['offer_id', 'status']);
            $table->index(['status', 'reserved_until']);
        });

        Schema::create('cart_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('offer_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('quantity')->default(1);
            $table->timestamps();
            $table->unique(['user_id', 'offer_id']);
        });

        Schema::create('home_blocks', function (Blueprint $table) {
            $table->id();
            $table->string('block_key')->unique();
            $table->string('type');
            $table->string('title');
            $table->string('subtitle')->nullable();
            $table->jsonb('settings')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('home_block_products', function (Blueprint $table) {
            $table->foreignId('home_block_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
            $table->primary(['home_block_id', 'product_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('home_block_products');
        Schema::dropIfExists('home_blocks');
        Schema::dropIfExists('cart_items');
        Schema::dropIfExists('keys');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('offers');
        Schema::dropIfExists('products');
        Schema::dropIfExists('sellers');
    }
};
