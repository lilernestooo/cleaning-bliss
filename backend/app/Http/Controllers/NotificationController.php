<?php
// app/Http/Controllers/NotificationController.php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\CustomerNotification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    // ── Get all notifications (latest 30) ───────────────────────
    public function index()
    {
        $notifications = Notification::orderBy('created_at', 'desc')
            ->limit(30)
            ->get();

        return response()->json($notifications);
    }

    // ── Get unread count ────────────────────────────────────────
    public function unreadCount()
    {
        $count = Notification::where('read', false)->count();
        return response()->json(['count' => $count]);
    }

    // ── Mark single notification as read ────────────────────────
    public function markRead($id)
    {
        $notification = Notification::findOrFail($id);
        $notification->update(['read' => true]);
        return response()->json($notification);
    }

    // ── Mark all as read ────────────────────────────────────────
    public function markAllRead()
    {
        Notification::where('read', false)->update(['read' => true]);
        return response()->json(['message' => 'All marked as read']);
    }

    // ── Admin: post an announcement ─────────────────────────────
    public function announce(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:100',
            'body'  => 'required|string|max:500',
        ]);

        $notification = Notification::notify(
            'announcement',
            $request->title,
            $request->body
        );

        // 📢 Broadcast to all customers
        CustomerNotification::notifyAll(
            'announcement',
            '📢 ' . $request->title,
            $request->body
        );

        return response()->json($notification, 201);
    }
}