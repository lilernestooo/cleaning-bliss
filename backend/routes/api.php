<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\CustomerNotificationController;
use App\Http\Controllers\VoucherController;

// ═══════════════════════════════════════════════════════════════
// 🌐 PUBLIC ROUTES — No authentication required
// ═══════════════════════════════════════════════════════════════
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);


// ═══════════════════════════════════════════════════════════════
// 🔐 AUTHENTICATED ROUTES — Any logged-in user (customer + admin)
// ═══════════════════════════════════════════════════════════════
Route::middleware('auth:sanctum')->group(function () {

    // ── Auth ──────────────────────────────────────────────────
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user',    [AuthController::class, 'user']);

    // ── Services (read-only for customers) ────────────────────
    Route::get('/services',      [ServiceController::class, 'index']);
    Route::get('/services/{id}', [ServiceController::class, 'show']);

    // ── Customer Orders ───────────────────────────────────────
    // Customers can only see/manage their OWN orders
    Route::get('/orders',             [OrderController::class, 'index']);
    Route::post('/orders',            [OrderController::class, 'store']);
    Route::get('/orders/{id}',        [OrderController::class, 'show']);
    Route::put('/orders/{id}',        [OrderController::class, 'update']);
    Route::delete('/orders/{id}',     [OrderController::class, 'destroy']);
    Route::patch('/orders/{id}/notified', function ($id, Request $request) {
        // Extra security: only mark YOUR OWN order as notified
        \App\Models\Order::where('user_id', $request->user()->id)
            ->findOrFail($id)
            ->update(['notified' => true]);
        return response()->json(['message' => 'Marked as notified']);
    });

    // ── Customer Vouchers ─────────────────────────────────────
    Route::get('/vouchers',           [VoucherController::class, 'index']);
    Route::post('/vouchers/claim',    [VoucherController::class, 'claim']);
    Route::post('/vouchers/validate', [VoucherController::class, 'validateCode']);
    Route::post('/vouchers/apply',    [VoucherController::class, 'apply']);

    // ── Customer Messages ─────────────────────────────────────
    // Specific routes BEFORE wildcard routes
    Route::get('/messages/unread',       [MessageController::class, 'unreadCount']);
    Route::get('/messages/admin-status', [MessageController::class, 'adminStatus']);
    Route::post('/messages/ask-ai',      [MessageController::class, 'askAi']);
    Route::get('/messages',              [MessageController::class, 'index']);
    Route::post('/messages',             [MessageController::class, 'store']);

    // ── Customer Notifications ────────────────────────────────
    // Specific routes BEFORE {id} wildcards
    Route::get('/customer/notifications/unread',      [CustomerNotificationController::class, 'unreadCount']);
    Route::patch('/customer/notifications/read-all',  [CustomerNotificationController::class, 'markAllRead']);
    Route::get('/customer/notifications',             [CustomerNotificationController::class, 'index']);
    Route::patch('/customer/notifications/{id}/read', [CustomerNotificationController::class, 'markRead']);

});


// ═══════════════════════════════════════════════════════════════
// 🛡️ ADMIN-ONLY ROUTES — Must be logged in AND have role=admin
//    Customers hitting these routes get 403 Forbidden
// ═══════════════════════════════════════════════════════════════
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {

    // ── Admin Dashboard ───────────────────────────────────────
    Route::get('/admin/dashboard', [AdminController::class, 'dashboard']);

    // ── Services CRUD (admin manages services) ────────────────
    Route::post('/services',        [ServiceController::class, 'store']);
    Route::put('/services/{id}',    [ServiceController::class, 'update']);
    Route::delete('/services/{id}', [ServiceController::class, 'destroy']);

    // ── Admin Orders ──────────────────────────────────────────
    // ⚠️ /admin/trashed-orders avoids SubstituteBindings conflict
    Route::get('/admin/trashed-orders',              [OrderController::class, 'trashed']);
    Route::get('/admin/orders',                      [OrderController::class, 'adminIndex']);
    Route::patch('/admin/orders/{id}/status',        [OrderController::class, 'adminUpdateStatus']);
    Route::delete('/admin/orders/{id}/delete',       [OrderController::class, 'adminDelete']);
    Route::post('/admin/orders/{id}/restore',        [OrderController::class, 'restore']);
    Route::delete('/admin/orders/{id}/force-delete', [OrderController::class, 'forceDelete']);

    // ── Walk-in Orders ────────────────────────────────────────
    Route::post('/admin/walkin-order', function (Request $request) {
        $request->validate([
            'customer_name'  => 'required|string',
            'service_id'     => 'required|exists:services,id',
            'total_price'    => 'required|numeric',
            'scheduled_date' => 'required|date',
        ]);

        $user = \App\Models\User::firstOrCreate(
            ['phone' => $request->customer_phone ?? 'walkin'],
            [
                'name'           => $request->customer_name,
                'email'          => 'walkin_' . time() . '@cleaningbliss.com',
                'password'       => bcrypt('walkin123'),
                'role'           => 'customer',
                'loyalty_points' => 0,
            ]
        );

        $order = \App\Models\Order::create([
            'user_id'        => $user->id,
            'service_id'     => $request->service_id,
            'status'         => 'Pending',
            'address'        => $request->address ?? 'Walk-in',
            'scheduled_date' => $request->scheduled_date,
            'total_price'    => $request->total_price,
            'notes'          => $request->notes,
        ]);

        return response()->json([
            'message' => 'Walk-in order created',
            'order'   => $order->load(['user', 'service']),
        ], 201);
    });

    // ── Users CRUD ────────────────────────────────────────────
    Route::get('/users', function () {
        return response()->json(\App\Models\User::latest()->get());
    });
    Route::post('/users', function (Request $request) {
        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users',
            'password' => 'required|min:6',
        ]);
        $user = \App\Models\User::create([
            'name'           => $request->name,
            'email'          => $request->email,
            'phone'          => $request->phone,
            'role'           => $request->role ?? 'customer',
            'loyalty_points' => $request->loyalty_points ?? 0,
            'password'       => bcrypt($request->password),
        ]);
        return response()->json($user, 201);
    });
    Route::put('/users/{id}', function (Request $request, $id) {
        $user = \App\Models\User::findOrFail($id);
        $data = $request->only(['name', 'email', 'phone', 'role', 'loyalty_points']);
        if ($request->filled('password')) {
            $data['password'] = bcrypt($request->password);
        }
        $user->update($data);
        return response()->json($user);
    });
    Route::delete('/users/{id}', function ($id) {
        \App\Models\User::findOrFail($id)->delete();
        return response()->json(['message' => 'User deleted successfully']);
    });

    // ── Customers ─────────────────────────────────────────────
    Route::apiResource('customers', CustomerController::class);

    // ── Admin Messages ────────────────────────────────────────
    Route::get('/admin/messages/unread',         [MessageController::class, 'adminUnreadCount']);
    Route::get('/admin/conversations',           [MessageController::class, 'adminConversations']);
    Route::get('/admin/conversations/{userId}',  [MessageController::class, 'adminThread']);
    Route::post('/admin/conversations/{userId}', [MessageController::class, 'adminReply']);

    // ── Admin Notifications ───────────────────────────────────
    // Specific routes BEFORE {id} wildcards
    Route::get('/admin/notifications/unread',      [NotificationController::class, 'unreadCount']);
    Route::patch('/admin/notifications/read-all',  [NotificationController::class, 'markAllRead']);
    Route::post('/admin/notifications/announce',   [NotificationController::class, 'announce']);
    Route::get('/admin/notifications',             [NotificationController::class, 'index']);
    Route::patch('/admin/notifications/{id}/read', [NotificationController::class, 'markRead']);

    // ── Admin Vouchers ────────────────────────────────────────
    Route::get('/admin/vouchers', [VoucherController::class, 'adminIndex']);

});