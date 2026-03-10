<?php
// app/Http/Controllers/MessageController.php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class MessageController extends Controller
{
    // ── CUSTOMER: get own messages ──────────────────────────────
    public function index(Request $request)
    {
        $messages = Message::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'asc')
            ->get();

        Message::where('user_id', $request->user()->id)
            ->where('sender', 'admin')
            ->where('read', false)
            ->update(['read' => true]);

        return response()->json($messages);
    }

    // ── CUSTOMER: send message ──────────────────────────────────
    public function store(Request $request)
    {
        $request->validate(['body' => 'required|string|max:1000']);

        $message = Message::create([
            'user_id' => $request->user()->id,
            'body'    => $request->body,
            'sender'  => 'customer',
            'read'    => false,
        ]);

        // 🔔 Notify admin of new message
        Notification::notify(
            'new_message',
            '💬 New Message from Customer',
            $request->user()->name . ': ' . $request->body,
            $message->id,
            'message'
        );

        return response()->json($message, 201);
    }

    // ── AI: ask Bubbles and save reply ──────────────────────────
    public function askAi(Request $request)
    {
        $request->validate(['body' => 'required|string|max:1000']);

        $user = $request->user();

        // Get last 6 messages for context
        $history = Message::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->limit(6)
            ->get()
            ->reverse()
            ->values();

        $systemPrompt = "You are Bubbles, the friendly AI mascot of CleaningBliss Laundry Shop in City of San Fernando, Pampanga, Philippines. You are a cute blue water droplet character who loves helping customers!

Your personality:
- Friendly, warm, and enthusiastic
- Keep responses SHORT (2-4 sentences max)
- Use emojis naturally but not excessively
- Be helpful about laundry services

About CleaningBliss:
- Located in City of San Fernando, Pampanga
- Services: Regular Wash (₱50/kg), Handwash Premium (delicate fabrics), Dry Cleaning, Wash & Iron
- Same-day service if booked before 10AM, pickup by 6PM
- Loyalty points: earn points per completed order, redeem for discounts
- Operating hours: Mon-Sat 8AM-7PM, Sun 9AM-5PM
- Contact: cleaningbliss@gmail.com | Facebook: fb.com/cleaningbliss

Customer name: {$user->name}

If asked about specific order details, direct them to check their dashboard.
If the customer has a serious concern, tell them a staff member will follow up soon.";

        // Build messages array for Anthropic
        $messages = $history->map(function ($msg) {
            return [
                'role'    => $msg->sender === 'customer' ? 'user' : 'assistant',
                'content' => $msg->body,
            ];
        })->toArray();

        // Add current message
        $messages[] = [
            'role'    => 'user',
            'content' => $request->body,
        ];

        // Call Anthropic API from backend
        $response = Http::withHeaders([
            'x-api-key'         => env('ANTHROPIC_API_KEY'),
            'anthropic-version' => '2023-06-01',
            'Content-Type'      => 'application/json',
        ])->post('https://api.anthropic.com/v1/messages', [
            'model'      => 'claude-haiku-4-5-20251001',
            'max_tokens' => 300,
            'system'     => $systemPrompt,
            'messages'   => $messages,
        ]);

        if (!$response->successful()) {
            return response()->json(['error' => 'AI service unavailable'], 500);
        }

        $aiText = $response->json('content.0.text')
            ?? "Hi! I'm having a little hiccup right now. Please try again! 💧";

        // Save AI reply to DB
        $aiMessage = Message::create([
            'user_id' => $user->id,
            'body'    => $aiText,
            'sender'  => 'admin',
            'read'    => true,
        ]);

        return response()->json($aiMessage, 201);
    }

    // ── CUSTOMER: count unread admin replies ────────────────────
    public function unreadCount(Request $request)
    {
        $count = Message::where('user_id', $request->user()->id)
            ->where('sender', 'admin')
            ->where('read', false)
            ->count();

        return response()->json(['count' => $count]);
    }

    // ── ADMIN: list all conversations ───────────────────────────
    public function adminConversations()
    {
        $userIds = Message::select('user_id')
            ->distinct()
            ->pluck('user_id');

        $conversations = [];

        foreach ($userIds as $userId) {
            $user = User::find($userId);
            if (!$user) continue;

            $lastMessage = Message::where('user_id', $userId)
                ->orderBy('created_at', 'desc')
                ->first();

            $unread = Message::where('user_id', $userId)
                ->where('sender', 'customer')
                ->where('read', false)
                ->count();

            $conversations[] = [
                'user_id'      => $user->id,
                'name'         => $user->name,
                'email'        => $user->email,
                'last_message' => $lastMessage,
                'unread'       => $unread,
            ];
        }

        usort($conversations, function ($a, $b) {
            $aTime = $a['last_message']->created_at ?? 0;
            $bTime = $b['last_message']->created_at ?? 0;
            return $bTime <=> $aTime;
        });

        return response()->json(array_values($conversations));
    }

    // ── ADMIN: get messages for a specific user ─────────────────
    public function adminThread($userId)
    {
        $messages = Message::where('user_id', $userId)
            ->orderBy('created_at', 'asc')
            ->get();

        Message::where('user_id', $userId)
            ->where('sender', 'customer')
            ->where('read', false)
            ->update(['read' => true]);

        return response()->json($messages);
    }

    // ── ADMIN: reply to a user ──────────────────────────────────
    public function adminReply(Request $request, $userId)
    {
        $request->validate(['body' => 'required|string|max:1000']);

        $message = Message::create([
            'user_id' => $userId,
            'body'    => $request->body,
            'sender'  => 'admin',
            'read'    => false,
        ]);

        return response()->json($message, 201);
    }

    // ── ADMIN: total unread ─────────────────────────────────────
    public function adminUnreadCount()
    {
        $count = Message::where('sender', 'customer')
            ->where('read', false)
            ->count();

        return response()->json(['count' => $count]);
    }

    // ── ADMIN: online status ────────────────────────────────────
    public function adminStatus()
    {
        return response()->json(['online' => true]);
    }
}