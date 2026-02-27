<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory;

    protected $fillable = [
    'name',
    'description',
    'price_per_kg',
    'duration',
    ];

    // Service has many Orders
    public function orders()
    {
        return $this->hasMany(Order::class);
    }
}