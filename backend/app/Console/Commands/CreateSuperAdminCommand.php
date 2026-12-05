<?php

namespace App\Console\Commands;

use App\Models\Role;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class CreateSuperAdminCommand extends Command
{
    protected $signature = 'jds:create-super-admin
                            {--name= : Full name of the Super Admin}
                            {--email= : Email address of the Super Admin}
                            {--phone= : Optional contact phone number}';

    protected $description = 'Securely provision a Super Admin user without hardcoded production passwords';

    public function handle(): int
    {
        $superAdminRole = Role::query()->where('slug', Role::SUPER_ADMIN)->first();
        if (! $superAdminRole) {
            $this->error('Roles are not seeded yet. Run: php artisan db:seed --class=RolesAndPermissionsSeeder');
            return self::FAILURE;
        }

        $name = $this->option('name') ?: $this->ask('Super Admin Full Name');
        $email = $this->option('email') ?: $this->ask('Super Admin Email Address');
        $phone = $this->option('phone') ?: $this->ask('Phone Number (optional)', '');

        $password = $this->secret('Enter Super Admin Password (min 10 chars, mixed case, number & symbol)');
        $confirm = $this->secret('Confirm Super Admin Password');

        if ($password !== $confirm) {
            $this->error('Password confirmation does not match.');
            return self::FAILURE;
        }

        $validator = Validator::make([
            'name' => $name,
            'email' => $email,
            'password' => $password,
        ], [
            'name' => ['required', 'string', 'min:2', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:10'],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }
            return self::FAILURE;
        }

        $user = DB::transaction(function () use ($name, $email, $phone, $password, $superAdminRole): User {
            $user = User::create([
                'name' => trim((string) $name),
                'email' => strtolower(trim((string) $email)),
                'phone' => $phone ? trim((string) $phone) : null,
                'password' => $password,
                'is_active' => true,
                'email_verified_at' => now(),
            ]);

            $user->roles()->sync([$superAdminRole->id]);

            return $user;
        });

        $this->info("Super Admin provisioned successfully: {$user->email} (ID: {$user->id})");

        return self::SUCCESS;
    }
}
