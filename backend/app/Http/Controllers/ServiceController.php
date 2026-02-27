<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    // Get all services (public)
    public function index()
    {
        $services = Service::latest()->get();
        return response()->json($services);
    }

    // Create a new service (admin only later)
    public function store(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string',
            'price'       => 'required|numeric',
            'duration'    => 'nullable|string',
        ]);

        $service = Service::create($request->all());

        return response()->json([
            'message' => 'Service created successfully',
            'service' => $service,
        ], 201);
    }

    // Get a single service
    public function show(string $id)
    {
        $service = Service::findOrFail($id);
        return response()->json($service);
    }

    // Update a service (admin only later)
    public function update(Request $request, string $id)
    {
        $service = Service::findOrFail($id);

        $service->update($request->only([
            'name',
            'description',
            'price',
            'duration',
        ]));

        return response()->json([
            'message' => 'Service updated successfully',
            'service' => $service,
        ]);
    }

    // Delete a service (admin only later)
    public function destroy(string $id)
    {
        $service = Service::findOrFail($id);
        $service->delete();

        return response()->json(['message' => 'Service deleted successfully']);
    }
}