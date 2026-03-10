<?php
// app/Models/Voucher.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

use Illuminate\Support\Str;

class Voucher extends Model
{
    protected $fillable = [
        'user_id',
        'code',
        'discount_percent',
        'status',
        'expires_at',
        'used_on_order_id',
    ];

    protected $casts = [
        'expires_at'       => 'datetime',
        'discount_percent' => 'decimal:2',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function usedOnOrder()
    {
        return $this->belongsTo(Order::class, 'used_on_order_id');
    }

    // ── Generate unique voucher code ────────────────────────────
    public static function generateCode(): string
    {
        do {
            $code = 'CB-' . strtoupper(substr(md5(uniqid()), 0, 6));
        } while (self::where('code', $code)->exists());

        return $code;
    }

   // ── Check if expired and update status ──────────────────────
    public function checkExpiry(): void
    {
        // Ensure we have an expiry date and it's in the past
        if ($this->status === 'active' && $this->expires_at && Carbon::now()->gt($this->expires_at)) {
            $this->status = 'expired';
            $this->save(); // Force immediate database update
        }
    }

    // ── Create voucher for user (max 3 active) ──────────────────
    public static function createForUser(int $userId): ?self
    {
        $activeCount = self::where('user_id', $userId)
            ->where('status', 'active')
            ->where('expires_at', '>', Carbon::now())
            ->count();

        if ($activeCount >= 3) return null; // max 3 vouchers

        return self::create([
            'user_id'          => $userId,
            'code'             => self::generateCode(),
            'discount_percent' => 20.00,
            'status'           => 'active',
            'expires_at'       => Carbon::now()->addDays(7),
        ]);
    }
}