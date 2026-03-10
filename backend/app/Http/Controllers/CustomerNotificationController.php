<?php
// app/Http/Controllers/CustomerNotificationController.php

namespace App\Http\Controllers;

use App\Models\CustomerNotification;
use Illuminate\Http\Request;

class CustomerNotificationController extends Controller
{
    // ── Get own notifications ───────────────────────────────────
    public function index(Request $request)
    {
        $notifications = CustomerNotification::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->limit(30)
            ->get();

        return response()->json($notifications);
    }

    // ── Get unread count ────────────────────────────────────────
    public function unreadCount(Request $request)
    {
        $count = CustomerNotification::where('user_id', $request->user()->id)
            ->where('read', false)
            ->count();

        return response()->json(['count' => $count]);
    }

    // ── Mark single as read ─────────────────────────────────────
    public function markRead(Request $request, $id)
    {
        $notif = CustomerNotification::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $notif->update(['read' => true]);
        return response()->json($notif);
    }

    // ── Mark all as read ────────────────────────────────────────
    public function markAllRead(Request $request)
    {
        CustomerNotification::where('user_id', $request->user()->id)
            ->where('read', false)
            ->update(['read' => true]);
        return response()->json(['message' => 'All marked as read']);
    }
}