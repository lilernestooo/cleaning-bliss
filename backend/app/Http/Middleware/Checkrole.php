<?php
// app/Http/Middleware/CheckRole.php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckRole
{
    public function handle(Request $request, Closure $next, string $role): mixed
    {
        // Check if user is logged in AND has the required role
        if (!$request->user() || $request->user()->role !== $role) {
            return response()->json([
                'error'   => 'Unauthorized. Insufficient permissions.',
                'message' => 'You do not have access to this resource.'
            ], 403);
        }

        return $next($request);
    }
}