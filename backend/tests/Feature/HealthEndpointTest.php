<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthEndpointTest extends TestCase
{
    public function test_api_v1_health_endpoint_returns_ok_status(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'status',
                'service',
                'version',
                'database',
                'timestamp',
            ])
            ->assertJson([
                'status' => 'ok',
                'service' => 'jds-properties-api',
                'version' => 'v1',
                'database' => 'connected',
            ]);
    }
}
