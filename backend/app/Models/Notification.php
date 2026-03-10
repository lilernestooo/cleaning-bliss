<?php
// app/Models/Notification.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $fillable = [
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

    // Helper to create notifications easily from anywhere
    public static function notify(string $type, string $title, string $body, $referenceId = null, $referenceType = null): self
    {
        return self::create([
            'type'           => $type,
            'title'          => $title,
            'body'           => $body,
            'reference_id'   => $referenceId,
            'reference_type' => $referenceType,
            'read'           => false,
        ]);
    }
}