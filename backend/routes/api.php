<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\AdminController;

// ─── Public Routes (no auth required) ────────────────────────────────────────
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// ─── Protected Routes (auth required) ────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::patch('/orders/{id}/notified', function ($id) {
    \App\Models\Order::findOrFail($id)->update(['notified' => true]);
    return response()->json(['message' => 'Marked as notified']);
});
    Route::post('/admin/walkin-order', function (\Illuminate\Http\Request $request) {
    $request->validate([
        'customer_name'  => 'required|string',
        'service_id'     => 'required|exists:services,id',
        'total_price'    => 'required|numeric',
        'scheduled_date' => 'required|date',
    ]);

    // Find existing user by phone or create a walk-in user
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

    // Admin
    Route::get('/admin/dashboard', [AdminController::class, 'dashboard']);
    Route::get('/admin/orders', [OrderController::class, 'adminIndex']);
    Route::get('/admin/orders/trashed', [OrderController::class, 'trashed']);
    Route::post('/admin/orders/{id}/restore', [OrderController::class, 'restore']);
    Route::delete('/admin/orders/{id}/force-delete', [OrderController::class, 'forceDelete']);

    // Users CRUD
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

    // Customers
    Route::apiResource('customers', CustomerController::class);

    // Orders
    Route::apiResource('orders', OrderController::class);

    // Services
    Route::apiResource('services', ServiceController::class);

});