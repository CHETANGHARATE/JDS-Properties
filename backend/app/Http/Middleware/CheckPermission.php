<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.',
            ], 401);
        }

        $allowed = collect($permissions)
            ->flatMap(fn (string $item) => explode('|', $item))
            ->map(fn (string $slug) => trim($slug))
            ->filter();

        if ($allowed->isEmpty()) {
            return $next($request);
        }

        foreach ($allowed as $permissionSlug) {
            if ($user->hasPermission($permissionSlug)) {
                return $next($request);
            }
        }

        return response()->json([
            'success' => false,
            'message' => 'You do not have permission to perform this action.',
        ], 403);
    }
}
