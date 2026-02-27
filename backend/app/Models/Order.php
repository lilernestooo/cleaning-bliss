<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes; // <--- ADD THIS LINE

class Order extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'service_id',
        'status',
        'address',
        'scheduled_date',
        'total_price',
        'notes',
        'notified',
    ];

    // Order belongs to a User
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Order belongs to a Service
    public function service()
    {
        return $this->belongsTo(Service::class);
    }
}