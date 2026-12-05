<?php

namespace App\Services;

use Illuminate\Support\Str;

class SimulatedPaymentProcessor
{
    public function charge(): string
    {
        return 'SIMULATED-'.Str::upper((string) Str::uuid());
    }
}
