<?php

namespace Taily\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Taily\Enums\AnimalTypeIcon;
use Taily\Enums\UserRole;
use Taily\Models\AnimalType;
use Taily\Models\User;
use Taily\Tests\TestCase;

class AnimalTypeIconTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['name' => 'Admin', 'email' => 'admin@example.com', 'role' => UserRole::ADMIN]);
    }

    public function test_an_animal_type_is_created_with_an_icon(): void
    {
        $this->actingAs($this->admin)
            ->withHeader('referer', 'http://localhost')
            ->postJson('/internal/animal-types', ['title' => 'Kaninchen', 'icon' => 'rabbit'])
            ->assertCreated()
            ->assertJsonPath('data.icon', 'rabbit');

        $this->assertSame(AnimalTypeIcon::RABBIT, AnimalType::firstWhere('title', 'Kaninchen')->icon);
    }

    public function test_the_icon_is_optional_and_can_be_removed(): void
    {
        $type = AnimalType::create(['title' => 'Hund', 'icon' => 'dog']);

        $this->actingAs($this->admin)
            ->withHeader('referer', 'http://localhost')
            ->putJson("/internal/animal-types/{$type->id}", ['title' => 'Hund', 'icon' => null])
            ->assertOk()
            ->assertJsonPath('data.icon', null);

        $this->assertNull($type->fresh()->icon);
    }

    public function test_an_unknown_icon_is_rejected(): void
    {
        $type = AnimalType::create(['title' => 'Hund']);

        $this->actingAs($this->admin)
            ->withHeader('referer', 'http://localhost')
            ->putJson("/internal/animal-types/{$type->id}", ['title' => 'Hund', 'icon' => 'unicorn'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('icon');
    }
}
