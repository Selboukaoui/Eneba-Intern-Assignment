<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## Local PostgreSQL with Docker

The Compose service reads the `DB_*` values from this directory's `.env`. For a fresh checkout, copy `.env.example` to `.env`; keep any existing `.env` rather than overwriting it.

```sh
cd api
docker compose up -d
php artisan migrate
php artisan db:seed
```

PostgreSQL 16 listens on `localhost:5432` and persists data in the `postgres_data_v16` Docker volume. The local development credentials are defined in `.env.example`; change them in `.env` if needed. For a fresh Laravel environment with no `APP_KEY`, run `php artisan key:generate` once before seeding. Seeded digital keys are demo values and must not be used for real purchases.

## Cart API

Cart routes require a Sanctum bearer token:

- `GET /api/cart` returns the signed-in user's items and totals grouped by currency.
- `POST /api/cart/items` accepts `offer_id` and optional `quantity` (1-99). Adding an offer already in the cart increases its quantity.
- `DELETE /api/cart/items/{cartItem}` removes that item from the signed-in user's cart.

Totals use each offer's current active price. Unavailable offers remain visible in the cart but are excluded from totals.

## Checkout and order history

- `POST /api/checkout` requires an `Idempotency-Key` header and a cart with available keys. It processes one currency per order, simulates a successful payment, and returns the paid order with delivered keys.
- `GET /api/orders` returns the signed-in user's order history and purchased keys.

Checkout reserves keys inside a database transaction using row locks (`FOR UPDATE SKIP LOCKED` on PostgreSQL). If stock is insufficient, the transaction rolls back and the cart remains unchanged. The payment reference is simulated; no payment provider is contacted.

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
