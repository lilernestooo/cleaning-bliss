<?php
// app/Models/Message.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    protected $fillable = ['user_id', 'body', 'sender', 'read'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}