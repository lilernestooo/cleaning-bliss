<?php
// app/Models/CustomerNotification.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerNotification extends Model
{
    protected $table = 'customer_notifications';

    protected $fillable = [
        'user_id',
        'type',
        'title',
        'body',
        'reference_id',
        'reference_type',
        'read',
    ];

    protected $casts = [
        'read' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // ── Helper: create a notification for a specific user ───────
    public static function notifyUser(int $userId, string $type, string $title, string $body, $referenceId = null, $referenceType = null): self
    {
        return self::create([
            'user_id'        => $userId,
            'type'           => $type,
            'title'          => $title,
            'body'           => $body,
            'reference_id'   => $referenceId,
            'reference_type' => $referenceType,
            'read'           => false,
        ]);
    }

    // ── Helper: broadcast to ALL customers (for announcements) ──
    public static function notifyAll(string $type, string $title, string $body): void
    {
        $customers = User::where('role', 'customer')->pluck('id');
        foreach ($customers as $userId) {
            self::notifyUser($userId, $type, $title, $body);
        }
    }
}