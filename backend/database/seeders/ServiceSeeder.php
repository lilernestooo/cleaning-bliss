<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'name'        => 'Regular Wash',
                'description' => 'Standard washing and drying for everyday clothes.',
                'price_per_kg' => 50.00,
                'duration'    => '2-3 hours',
            ],
            [
                'name'        => 'Deep Clean Wash',
                'description' => 'Heavy duty washing for heavily soiled clothes.',
                'price_per_kg' => 80.00,
                'duration'    => '3-4 hours',
            ],
            [
                'name'        => 'Handwash Premium',
                'description' => 'Gentle handwash for delicate and sensitive fabrics.',
                'price_per_kg' => 120.00,
                'duration'    => '4-5 hours',
            ],
            [
                'name'        => 'Dry Cleaning',
                'description' => 'Professional dry cleaning for suits, gowns, and formal wear.',
                'price_per_kg' => 200.00,
                'duration'    => '1-2 days',
            ],
            [
                'name'        => 'Wash & Iron',
                'description' => 'Full wash, dry, and ironing service for crisp clean clothes.',
                'price_per_kg' => 100.00,
                'duration'    => '3-5 hours',
            ],
        ];

        foreach ($services as $service) {
            Service::create($service);
        }
    }
}