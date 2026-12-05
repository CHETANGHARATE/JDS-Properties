<?php

namespace App\Providers;

use App\Models\Enquiry;
use App\Models\Property;
use App\Models\Role;
use App\Models\User;
use App\Policies\EnquiryPolicy;
use App\Policies\PropertyPolicy;
use App\Policies\RolePolicy;
use App\Policies\UserPolicy;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(User::class, UserPolicy::class);
        Gate::policy(Role::class, RolePolicy::class);
        Gate::policy(Property::class, PropertyPolicy::class);
        Gate::policy(Enquiry::class, EnquiryPolicy::class);

        ResetPassword::createUrlUsing(function (User $user, string $token): string {
            $frontendUrl = rtrim((string) env('FRONTEND_URL', 'http://localhost:3000'), '/');

            return $frontendUrl . '/admin/reset-password?token=' . urlencode($token)
                . '&email=' . urlencode($user->email);
        });

        RateLimiter::for('admin-login', function (Request $request): Limit {
            $key = strtolower((string) $request->input('email')) . '|' . $request->ip();

            return Limit::perMinute(5)->by($key);
        });

        RateLimiter::for('public-enquiries', function (Request $request): Limit {
            return Limit::perMinute(10)->by($request->ip());
        });
    }
}
