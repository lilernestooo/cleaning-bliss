<?php
// app/Http/Controllers/OrderController.php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Notification;
use App\Models\CustomerNotification;
use App\Models\Voucher;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    // ── Customer: get own orders ────────────────────────────────
    public function index(Request $request)
    {
        $orders = Order::with('service')
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($orders);
    }

    // ── Customer: create order ──────────────────────────────────
    public function store(Request $request)
    {
        $request->validate([
            'service_id'     => 'required|exists:services,id',
            'address'        => 'required|string',
            'scheduled_date' => 'required|date',
            'total_price'    => 'required|numeric|min:0',
            'notes'          => 'nullable|string',
            'voucher_code'   => 'nullable|string',
        ]);

        $finalPrice  = $request->total_price;
        $voucherCode = null;

        // Apply voucher if provided
        if ($request->filled('voucher_code')) {
            $voucher = Voucher::where('code', $request->voucher_code)
                ->where('user_id', $request->user()->id)
                ->where('status', 'active')
                ->where('expires_at', '>', now())
                ->first();

            if ($voucher) {
                $discount    = ($voucher->discount_percent / 100) * $finalPrice;
                $finalPrice  = max(0, $finalPrice - $discount);
                $voucherCode = $voucher->code;
            }
        }

        $order = Order::create([
            'user_id'        => $request->user()->id,
            'service_id'     => $request->service_id,
            'status'         => 'Pending',
            'address'        => $request->address,
            'scheduled_date' => $request->scheduled_date,
            'total_price'    => round($finalPrice, 2),
            'notes'          => $request->notes,
        ]);

        // Mark voucher as used
        if ($voucherCode) {
            \App\Http\Controllers\VoucherController::markUsed($voucherCode, $order->id);
        }

        $order->load(['user', 'service']);

        // 🔔 Notify admin of new order
        Notification::notify(
            'new_order',
            '🧺 New Order Received!',
            "{$order->user->name} booked {$order->service->name} — ₱" . number_format($order->total_price, 2),
            $order->id,
            'order'
        );

        // 🔔 Notify customer — order confirmed
        CustomerNotification::notifyUser(
            $order->user_id,
            'new_order',
            '🧺 Order Confirmed!',
            "Your order for {$order->service->name} has been received. We'll start working on it shortly!" .
            ($voucherCode ? " Voucher {$voucherCode} applied — 20% off!" : ''),
            $order->id,
            'order'
        );

        return response()->json($order, 201);
    }

    // ── Customer: get single order ──────────────────────────────
    public function show(Request $request, $id)
    {
        $order = Order::with('service')
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json($order);
    }

    // ── Customer: update order ──────────────────────────────────
    public function update(Request $request, $id)
    {
        $order = Order::where('user_id', $request->user()->id)->findOrFail($id);
        $order->update($request->only(['address', 'scheduled_date', 'notes']));
        return response()->json($order->load('service'));
    }

    // ── Customer: delete order ──────────────────────────────────
    public function destroy(Request $request, $id)
    {
        $order = Order::where('user_id', $request->user()->id)->findOrFail($id);
        $order->delete();
        return response()->json(['message' => 'Order deleted']);
    }

    // ── Admin: get all orders ───────────────────────────────────
    public function adminIndex()
    {
        // withoutTrashed is default but explicit here for clarity
        $orders = Order::with(['user', 'service'])
            ->whereNull('deleted_at')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($orders);
    }

    // ── Admin: update order status ──────────────────────────────
    public function adminUpdateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:Pending,Washing,Folding,Ready,Completed',
        ]);

        // Use withTrashed so soft-deleted orders can still be found
        $order = Order::withTrashed()->with(['user', 'service'])->findOrFail($id);
        $oldStatus = $order->status;
        $newStatus = $request->status;

        $order->update(['status' => $newStatus]);

        // Award loyalty points on Completed
        if ($newStatus === 'Completed' && $oldStatus !== 'Completed') {
            $points = floor($order->total_price / 10);
            $order->user->increment('loyalty_points', $points);
        }

        $statusEmojis = [
            'Pending'   => '🧺',
            'Washing'   => '🫧',
            'Folding'   => '✨',
            'Ready'     => '🎉',
            'Completed' => '🌟',
        ];
        $statusMessages = [
            'Pending'   => 'Your order has been received and is in the queue.',
            'Washing'   => 'Your laundry is now being washed. Sit back and relax! 💧',
            'Folding'   => 'Almost done! Your laundry is being folded and prepared.',
            'Ready'     => 'Your laundry is ready for pickup! Come visit us. 👕',
            'Completed' => 'Your order is complete. Thank you for choosing CleaningBliss! 🌟',
        ];
        $emoji = $statusEmojis[$newStatus] ?? '📋';

        // 🔔 Notify admin of status change
        Notification::notify(
            'status_changed',
            "{$emoji} Order #{$order->id} → {$newStatus}",
            "{$order->user->name}'s order is now {$newStatus}.",
            $order->id,
            'order'
        );

        // 🔔 Notify customer of status change
        CustomerNotification::notifyUser(
            $order->user_id,
            'status_changed',
            "{$emoji} Order Update — {$newStatus}",
            $statusMessages[$newStatus] ?? "Your order status has been updated to {$newStatus}.",
            $order->id,
            'order'
        );

        // 🔔 Notify customer of points earned on Completed
        if ($newStatus === 'Completed' && $oldStatus !== 'Completed') {
            $points = floor($order->total_price / 10);
            CustomerNotification::notifyUser(
                $order->user_id,
                'points_earned',
                "🌟 +{$points} Loyalty Points Earned!",
                "You earned {$points} points from your completed order. Keep washing to earn more!",
                $order->id,
                'order'
            );

            // 🎟️ Check if customer reached 100 points milestone → auto notify to claim voucher
            $freshUser = $order->user->fresh();
            if ($freshUser->loyalty_points >= 100) {
                $activeVouchers = \App\Models\Voucher::where('user_id', $freshUser->id)
                    ->where('status', 'active')
                    ->where('expires_at', '>', now())
                    ->count();

                if ($activeVouchers < 3) {
                    CustomerNotification::notifyUser(
                        $freshUser->id,
                        'voucher_available',
                        '🎟️ You Can Claim a Voucher!',
                        "You have {$freshUser->loyalty_points} points! Claim your 20% off voucher now before it's gone. Go to My Vouchers!",
                        null,
                        null
                    );
                }
            }
        }

        return response()->json($order->fresh(['user', 'service']));
    }

    // ── Admin: soft delete order (from kanban) ──────────────────
    public function adminDelete($id)
    {
        $order = Order::findOrFail($id);
        $order->delete(); // soft delete
        return response()->json(['message' => 'Order moved to trash']);
    }

    // ── Soft delete (trash) ─────────────────────────────────────
    public function trashed()
    {
        $orders = Order::onlyTrashed()->with(['user', 'service'])->get();
        return response()->json($orders);
    }

    public function restore($id)
    {
        $order = Order::onlyTrashed()->findOrFail($id);
        $order->restore();
        return response()->json(['message' => 'Order restored']);
    }

    public function forceDelete($id)
    {
        $order = Order::onlyTrashed()->findOrFail($id);
        $order->forceDelete();
        return response()->json(['message' => 'Order permanently deleted']);
    }
}