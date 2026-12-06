<?php

namespace Taily\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Taily\Enums\UserRole;
use Taily\Models\User;
use Taily\Support\Letterhead;
use Taily\Support\RichText\RichText;
use Taily\Tests\TestCase;

class LetterheadSettingsTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/internal/settings/letterhead';

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake(Letterhead::DISK);
    }

    private function user(UserRole $role): User
    {
        return User::factory()->create([
            'name' => 'Tester',
            'email' => uniqid($role->value.'-').'@example.com',
            'role' => $role,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function column(int $lines): array
    {
        $content = [];

        for ($i = 1; $i <= $lines; $i++) {
            if ($i > 1) {
                $content[] = ['type' => 'hardBreak'];
            }
            $content[] = ['type' => 'text', 'text' => "Zeile $i"];
        }

        return RichText::doc(['type' => 'paragraph', 'content' => $content]);
    }

    /**
     * @param  array<string, mixed>  $extra
     */
    private function save(array $extra = [], ?User $user = null)
    {
        return $this->actingAs($user ?? $this->user(UserRole::ADMIN))
            ->withHeader('referer', 'http://localhost')
            ->post(self::URL, $extra + ['name' => 'Tierschutzverein', 'columns' => [$this->column(2)]], ['Accept' => 'application/json']);
    }

    public function test_show_is_empty_by_default_for_any_user(): void
    {
        $this->actingAs($this->user(UserRole::USER))
            ->getJson(self::URL)
            ->assertOk()
            ->assertJson(['name' => '', 'columns' => [], 'logo_url' => null]);
    }

    public function test_only_admins_can_update(): void
    {
        $this->save(user: $this->user(UserRole::USER))->assertForbidden();
    }

    public function test_only_admins_can_preview(): void
    {
        $this->actingAs($this->user(UserRole::USER))->get(self::URL.'/preview')->assertForbidden();
    }

    public function test_admin_saves_name_and_columns(): void
    {
        $this->save()->assertOk()->assertJsonPath('name', 'Tierschutzverein');

        $this->assertSame('Tierschutzverein', app(Letterhead::class)->get()['name']);
        $this->assertCount(1, app(Letterhead::class)->get()['columns']);
    }

    public function test_subtitle_is_saved_and_returned_by_show(): void
    {
        $this->save(['subtitle' => 'Gemeinnütziger Verein'])
            ->assertOk()
            ->assertJsonPath('subtitle', 'Gemeinnütziger Verein');

        $this->actingAs($this->user(UserRole::USER))
            ->getJson(self::URL)
            ->assertOk()
            ->assertJsonPath('subtitle', 'Gemeinnütziger Verein');
    }

    public function test_subtitle_of_100_characters_is_accepted_and_101_rejected(): void
    {
        $this->save(['subtitle' => str_repeat('a', 100)])->assertOk();
        $this->save(['subtitle' => str_repeat('a', 101)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('subtitle');
    }

    public function test_empty_column_slots_keep_the_column_in_its_position(): void
    {
        $this->save(['columns' => ['', $this->column(1), '']])->assertOk();

        $columns = $this->actingAs($this->user(UserRole::USER))->getJson(self::URL)->assertOk()->json('columns');

        $this->assertCount(2, $columns);
        $this->assertNull($columns[0]);
        $this->assertNotNull($columns[1]);
    }

    public function test_six_lines_are_accepted_and_seven_rejected(): void
    {
        $this->save(['columns' => [$this->column(6)]])->assertOk();
        $this->save(['columns' => [$this->column(7)]])->assertUnprocessable()->assertJsonValidationErrors('columns.0');
    }

    public function test_four_columns_are_rejected(): void
    {
        $this->save(['columns' => array_fill(0, 4, $this->column(1))])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('columns');
    }

    public function test_non_image_logo_is_rejected(): void
    {
        $this->save(['logo' => UploadedFile::fake()->create('logo.pdf', 10, 'application/pdf')])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('logo');
    }

    public function test_oversized_logo_is_rejected(): void
    {
        $this->save(['logo' => UploadedFile::fake()->image('logo.png')->size(3000)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('logo');
    }

    public function test_logo_is_replaced_and_removed(): void
    {
        $this->save(['logo' => UploadedFile::fake()->image('a.png', 40, 20)])->assertOk();
        $first = app(Letterhead::class)->get()['logo'];
        Storage::disk(Letterhead::DISK)->assertExists($first);

        $this->save(['logo' => UploadedFile::fake()->image('b.jpg', 40, 20)])->assertOk();
        $second = app(Letterhead::class)->get()['logo'];
        $this->assertNotSame($first, $second);
        Storage::disk(Letterhead::DISK)->assertMissing($first);
        Storage::disk(Letterhead::DISK)->assertExists($second);

        $this->save(['remove_logo' => true])->assertOk()->assertJsonPath('logo_url', null);
        Storage::disk(Letterhead::DISK)->assertMissing($second);
        $this->assertNull(app(Letterhead::class)->get()['logo']);
    }

    public function test_missing_columns_key_clears_the_columns(): void
    {
        $this->save()->assertOk();

        $this->actingAs($this->user(UserRole::ADMIN))
            ->withHeader('referer', 'http://localhost')
            ->post(self::URL, ['name' => 'Tierschutzverein'], ['Accept' => 'application/json'])
            ->assertOk();

        $this->assertSame([], app(Letterhead::class)->get()['columns']);
    }

    public function test_logo_url_is_a_signed_url_that_serves_the_logo(): void
    {
        $url = $this->save(['logo' => UploadedFile::fake()->image('a.png', 40, 20)])
            ->assertOk()
            ->json('logo_url');

        $this->assertStringStartsWith('http', $url);
        $this->assertStringNotContainsString('data:', $url);

        $this->get($url)->assertOk();
        $this->get(preg_replace('/signature=[^&]+/', 'signature=bad', $url))->assertForbidden();
    }

    public function test_preview_returns_a_pdf(): void
    {
        $this->save()->assertOk();

        $response = $this->actingAs($this->user(UserRole::ADMIN))->get(self::URL.'/preview');

        $response->assertOk();
        $this->assertSame('application/pdf', $response->headers->get('Content-Type'));
        $this->assertStringStartsWith('%PDF', $response->getContent());
    }
}
