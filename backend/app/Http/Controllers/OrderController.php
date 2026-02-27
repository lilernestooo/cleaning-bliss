<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    // Get all orders for the logged in user (customer)
    public function index(Request $request)
    {
        $orders = Order::with('service')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($orders);
    }

    // Get ALL orders (admin/staff only)
    public function adminIndex()
    {
        $orders = Order::with(['user', 'service'])
            ->latest()
            ->get();

        return response()->json($orders);
    }

    // Get trashed orders (admin only)
    public function trashed()
    {
        $orders = Order::with(['user', 'service'])
            ->onlyTrashed()
            ->latest()
            ->get();

        return response()->json($orders);
    }

    // Restore a trashed order
    public function restore(string $id)
    {
        $order = Order::onlyTrashed()->findOrFail($id);
        $order->restore();
        $order->update(['status' => 'Pending']);

        return response()->json([
            'message' => 'Order restored successfully',
            'order'   => $order,
        ]);
    }

    // Place a new order
    public function store(Request $request)
    {
        $request->validate([
            'service_id'     => 'required|exists:services,id',
            'address'        => 'required|string',
            'scheduled_date' => 'required|date',
            'total_price'    => 'required|numeric',
            'notes'          => 'nullable|string',
        ]);

        $order = Order::create([
            'user_id'        => $request->user()->id,
            'service_id'     => $request->service_id,
            'status'         => 'Pending',
            'address'        => $request->address,
            'scheduled_date' => $request->scheduled_date,
            'total_price'    => $request->total_price,
            'notes'          => $request->notes,
        ]);

        return response()->json([
            'message' => 'Order placed successfully',
            'order'   => $order->load('service'),
        ], 201);
    }

    // Get a single order
    public function show(Request $request, string $id)
    {
        $order = Order::with('service')
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json($order);
    }

    // Update order status (admin/kanban)
    // Also awards loyalty points and sets notified=false when status changes to Ready
    public function update(Request $request, string $id)
    {
        $order = Order::with('user')->findOrFail($id);
        $oldStatus = $order->status;
        $newStatus = $request->status;

        $order->update($request->only(['status', 'notes']));

        // Award loyalty points when status changes to Completed
        if ($newStatus === 'Completed' && $oldStatus !== 'Completed') {
            $points = intval($order->total_price / 10);
            $order->user->increment('loyalty_points', $points);
            // Mark as not notified so customer sees popup
            $order->update(['notified' => false]);
        }

        return response()->json([
            'message' => 'Order updated successfully',
            'order'   => $order,
        ]);
    }

    // Soft delete an order (move to trash)
    public function destroy(string $id)
    {
        $order = Order::findOrFail($id);
        $order->delete();

        return response()->json(['message' => 'Order moved to trash']);
    }

    // Permanently delete an order
    public function forceDelete(string $id)
    {
        $order = Order::onlyTrashed()->findOrFail($id);
        $order->forceDelete();

        return response()->json(['message' => 'Order permanently deleted']);
    }
}