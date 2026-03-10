<?php
// app/Http/Controllers/VoucherController.php

namespace App\Http\Controllers;

use App\Models\Voucher;
use App\Models\User;
use App\Models\CustomerNotification;
use Illuminate\Http\Request;
use Carbon\Carbon;

class VoucherController extends Controller
{
    // ── Customer: get own vouchers ──────────────────────────────
    public function index(Request $request)
    {
        // fetch all vouchers belonging to the authenticated user
        $vouchers = Voucher::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        // run expiry check on each model (this will update the database if needed)
        $vouchers->each->checkExpiry();

        // return the collection directly; calling fresh() on a collection
        // would throw a BadMethodCallException, which was causing 500 errors
        return response()->json($vouchers);
    }

    // Add this inside the VoucherController class
public function getStatus(Request $request)
{
    $user = $request->user();
    
    // Auto-check expiry for all user vouchers before returning
    $vouchers = Voucher::where('user_id', $user->id)
        ->where('status', 'active')
        ->get()
        ->each(fn($v) => $v->checkExpiry());

    return response()->json([
        'points' => $user->loyalty_points ?? 0,
        'active_vouchers' => $vouchers->where('status', 'active')->values(),
        'milestone' => 100
    ]);
}

    // ── Customer: claim voucher (deduct 100 points) ─────────────
    public function claim(Request $request)
    {
        $user = $request->user();

        // Check points
        if ($user->loyalty_points < 100) {
           return response()->json(['message' => 'Not enough points. You need 100 points.'], 400);
        }

        // Check max vouchers
        $activeCount = Voucher::where('user_id', $user->id)
            ->where('status', 'active')
            ->where('expires_at', '>', Carbon::now())
            ->count();

        if ($activeCount >= 3) {
            return response()->json([
                'error' => 'You already have 3 active vouchers. Use them before claiming more!'
            ], 422);
        }

        // Deduct 100 points and create voucher
        $user->decrement('loyalty_points', 100);
        $voucher = Voucher::createForUser($user->id);

        if (!$voucher) {
            // Refund points if creation failed
            $user->increment('loyalty_points', 100);
            return response()->json(['error' => 'Failed to create voucher.'], 500);
        }

        // 🔔 Notify customer
        CustomerNotification::notifyUser(
            $user->id,
            'voucher_earned',
            '🎟️ Voucher Claimed!',
            "Your 20% off voucher ({$voucher->code}) is ready! Valid for 7 days. Use it on your next booking!",
        );

        return response()->json([
            'voucher'          => $voucher,
            'remaining_points' => $user->fresh()->loyalty_points,
        ], 201);
    }

    // ── Customer: verify a voucher code before booking ─────────
    public function validateCode(Request $request)
    {
        $request->validate(['code' => 'required|string']);

        $voucher = Voucher::where('code', $request->code)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$voucher) {
            return response()->json(['valid' => false, 'error' => 'Voucher not found.'], 404);
        }

        $voucher->checkExpiry();
        $voucher->refresh();

        if ($voucher->status === 'expired') {
            return response()->json(['valid' => false, 'error' => 'This voucher has expired.'], 422);
        }

        if ($voucher->status === 'used') {
            return response()->json(['valid' => false, 'error' => 'This voucher has already been used.'], 422);
        }

        return response()->json([
            'valid'            => true,
            'voucher'          => $voucher,
            'discount_percent' => $voucher->discount_percent,
            'expires_at'       => $voucher->expires_at,
        ]);
    }

    // ── Customer: apply voucher on booking ──────────────────────
    public function apply(Request $request)
    {
        $request->validate([
            'code'        => 'required|string',
            'order_total' => 'required|numeric|min:0',
        ]);

        $voucher = Voucher::where('code', $request->code)
            ->where('user_id', $request->user()->id)
            ->where('status', 'active')
            ->where('expires_at', '>', Carbon::now())
            ->first();

        if (!$voucher) {
            return response()->json(['valid' => false, 'error' => 'Invalid or expired voucher.'], 422);
        }

        $discount    = ($voucher->discount_percent / 100) * $request->order_total;
        $finalTotal  = max(0, $request->order_total - $discount);

        return response()->json([
            'valid'            => true,
            'voucher_code'     => $voucher->code,
            'original_total'   => $request->order_total,
            'discount_amount'  => round($discount, 2),
            'final_total'      => round($finalTotal, 2),
            'discount_percent' => $voucher->discount_percent,
        ]);
    }

    // ── Internal: mark voucher as used after order placed ───────
    public static function markUsed(string $code, int $orderId): void
    {
        Voucher::where('code', $code)->update([
            'status'           => 'used',
            'used_on_order_id' => $orderId,
        ]);
    }

    // ── Admin: see all vouchers ──────────────────────────────────
    public function adminIndex()
    {
        $vouchers = Voucher::with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        // update each voucher's status if expired
        $vouchers->each->checkExpiry();

        // eager-loaded relationship is already present, return collection directly
        return response()->json($vouchers);
    }
}