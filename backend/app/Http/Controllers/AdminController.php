<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\User;
use App\Models\Service;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function dashboard()
    {
        $totalOrders    = Order::count();
        $pendingOrders  = Order::where('status', 'Pending')->count();
        $washingOrders  = Order::where('status', 'Washing')->count();
        $readyOrders    = Order::where('status', 'Ready')->count();
        $totalRevenue   = Order::whereNotNull('total_price')->sum('total_price');
        $totalCustomers = User::where('role', 'customer')->count();
        $recentOrders   = Order::with(['user', 'service'])
                            ->latest()
                            ->take(5)
                            ->get();

        return response()->json([
            'stats' => [
                'total_orders'    => $totalOrders,
                'pending_orders'  => $pendingOrders,
                'washing_orders'  => $washingOrders,
                'ready_orders'    => $readyOrders,
                'total_revenue'   => $totalRevenue,
                'total_customers' => $totalCustomers,
            ],
            'recent_orders' => $recentOrders,
        ]);
    }
}