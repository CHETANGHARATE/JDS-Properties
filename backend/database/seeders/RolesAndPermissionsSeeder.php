<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // Dashboard
            ['slug' => 'dashboard.view', 'name' => 'View Dashboard', 'module' => 'dashboard'],

            // Properties
            ['slug' => 'properties.view', 'name' => 'View Properties', 'module' => 'properties'],
            ['slug' => 'properties.create', 'name' => 'Create Properties', 'module' => 'properties'],
            ['slug' => 'properties.edit_own', 'name' => 'Edit Own Properties', 'module' => 'properties'],
            ['slug' => 'properties.edit_any', 'name' => 'Edit Any Property', 'module' => 'properties'],
            ['slug' => 'properties.publish', 'name' => 'Publish / Unpublish / Mark Sold or Rented', 'module' => 'properties'],
            ['slug' => 'properties.delete', 'name' => 'Delete Properties', 'module' => 'properties'],

            // Categories, Locations, Amenities
            ['slug' => 'categories.manage', 'name' => 'Manage Property Categories', 'module' => 'taxonomy'],
            ['slug' => 'locations.manage', 'name' => 'Manage Locations', 'module' => 'taxonomy'],
            ['slug' => 'amenities.manage', 'name' => 'Manage Amenities', 'module' => 'taxonomy'],

            // Enquiries CRM
            ['slug' => 'enquiries.view', 'name' => 'View Enquiries', 'module' => 'enquiries'],
            ['slug' => 'enquiries.update_status', 'name' => 'Update Enquiry Status & Follow-up', 'module' => 'enquiries'],
            ['slug' => 'enquiries.notes', 'name' => 'Add Internal Enquiry Notes', 'module' => 'enquiries'],
            ['slug' => 'enquiries.assign', 'name' => 'Assign Enquiries to Team', 'module' => 'enquiries'],
            ['slug' => 'enquiries.export', 'name' => 'Export Enquiries CSV', 'module' => 'enquiries'],
            ['slug' => 'contact_messages.manage', 'name' => 'Manage Contact Messages', 'module' => 'enquiries'],

            // CMS & Translations
            ['slug' => 'content.manage', 'name' => 'Manage Website Pages, Translations & SEO', 'module' => 'content'],

            // Settings & Email
            ['slug' => 'settings.manage', 'name' => 'Manage Website Settings', 'module' => 'settings'],
            ['slug' => 'email_settings.manage', 'name' => 'Manage SMTP & Email Recipients', 'module' => 'settings'],

            // Users, Roles & Audit
            ['slug' => 'users.manage', 'name' => 'Manage Admin Users', 'module' => 'users'],
            ['slug' => 'roles.manage', 'name' => 'Manage Roles & Permissions', 'module' => 'roles'],
            ['slug' => 'audit_logs.view', 'name' => 'View Audit Logs', 'module' => 'audit'],
        ];

        $permissionIdsBySlug = [];
        foreach ($permissions as $item) {
            $permission = Permission::updateOrCreate(
                ['slug' => $item['slug']],
                ['name' => $item['name'], 'module' => $item['module']]
            );
            $permissionIdsBySlug[$item['slug']] = $permission->id;
        }

        $roles = [
            Role::SUPER_ADMIN => [
                'name' => 'Super Admin',
                'description' => 'Full unrestricted platform access across all modules, team, settings, and SMTP.',
                'is_system' => true,
                'permissions' => array_keys($permissionIdsBySlug),
            ],
            Role::ADMIN => [
                'name' => 'Admin',
                'description' => 'Manages properties, categories, locations, enquiries, and assigned content.',
                'is_system' => true,
                'permissions' => [
                    'dashboard.view',
                    'properties.view',
                    'properties.create',
                    'properties.edit_own',
                    'properties.edit_any',
                    'properties.publish',
                    'properties.delete',
                    'categories.manage',
                    'locations.manage',
                    'amenities.manage',
                    'enquiries.view',
                    'enquiries.update_status',
                    'enquiries.notes',
                    'enquiries.assign',
                    'enquiries.export',
                    'contact_messages.manage',
                    'content.manage',
                ],
            ],
            Role::PROPERTY_MANAGER => [
                'name' => 'Property Manager',
                'description' => 'Adds properties, edits assigned properties, uploads images, and updates status.',
                'is_system' => true,
                'permissions' => [
                    'dashboard.view',
                    'properties.view',
                    'properties.create',
                    'properties.edit_own',
                    'properties.publish',
                ],
            ],
            Role::ENQUIRY_MANAGER => [
                'name' => 'Enquiry Manager',
                'description' => 'Views enquiries, updates CRM statuses, adds internal notes, and manages follow-ups.',
                'is_system' => true,
                'permissions' => [
                    'dashboard.view',
                    'enquiries.view',
                    'enquiries.update_status',
                    'enquiries.notes',
                    'enquiries.export',
                    'contact_messages.manage',
                ],
            ],
            Role::CONTENT_MANAGER => [
                'name' => 'Content Manager',
                'description' => 'Manages static website pages, multilingual content, and SEO metadata.',
                'is_system' => true,
                'permissions' => [
                    'dashboard.view',
                    'content.manage',
                ],
            ],
        ];

        foreach ($roles as $slug => $data) {
            $role = Role::updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $data['name'],
                    'description' => $data['description'],
                    'is_system' => $data['is_system'],
                ]
            );

            $ids = array_map(
                fn (string $permSlug) => $permissionIdsBySlug[$permSlug],
                $data['permissions']
            );

            $role->permissions()->sync($ids);
        }
    }
}
