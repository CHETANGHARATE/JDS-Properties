<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetApiLocale
{
    public const SUPPORTED = ['en', 'mr', 'hi'];

    public function handle(Request $request, Closure $next): Response
    {
        $requested = $request->query('locale')
            ?? $request->input('preferred_language')
            ?? $request->header('X-Locale')
            ?? substr((string) $request->header('Accept-Language', 'en'), 0, 2);

        $locale = in_array($requested, self::SUPPORTED, true) ? $requested : 'en';
        app()->setLocale($locale);

        return $next($request);
    }
}
