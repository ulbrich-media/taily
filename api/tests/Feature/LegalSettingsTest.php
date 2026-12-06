<?php

namespace Taily\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Taily\Enums\UserRole;
use Taily\Models\User;
use Taily\Support\RichText\RichText;
use Taily\Tests\TestCase;

class LegalSettingsTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/internal/settings/legal';

    private function user(UserRole $role): User
    {
        return User::factory()->create([
            'name' => 'Tester',
            'email' => uniqid($role->value.'-').'@example.com',
            'role' => $role,
        ]);
    }

    /**
     * @param  array<string, mixed>  $privacy
     * @param  array<string, mixed>  $imprint
     * @return array<string, mixed>
     */
    private function payload(array $privacy = [], array $imprint = []): array
    {
        return [
            'privacy' => $privacy + ['mode' => 'content', 'url' => null, 'content' => null],
            'imprint' => $imprint + ['mode' => 'content', 'url' => null, 'content' => null],
        ];
    }

    private function save(array $payload)
    {
        return $this->actingAs($this->user(UserRole::ADMIN))
            ->withHeader('referer', 'http://localhost')
            ->putJson(self::URL, $payload);
    }

    public function test_defaults_are_content_mode_without_content(): void
    {
        $this->actingAs($this->user(UserRole::USER))
            ->getJson(self::URL)
            ->assertOk()
            ->assertJsonPath('privacy', ['mode' => 'content', 'url' => null, 'content' => null])
            ->assertJsonPath('imprint', ['mode' => 'content', 'url' => null, 'content' => null]);
    }

    public function test_a_non_admin_can_read_but_not_change_the_settings(): void
    {
        $user = $this->user(UserRole::USER);

        $this->actingAs($user)->getJson(self::URL)->assertOk();

        $this->actingAs($user)
            ->withHeader('referer', 'http://localhost')
            ->putJson(self::URL, $this->payload())
            ->assertForbidden();
    }

    public function test_guests_are_rejected(): void
    {
        $this->getJson(self::URL)->assertUnauthorized();
    }

    public function test_an_admin_can_save_a_link_and_content(): void
    {
        $doc = RichText::doc(['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Impressum Text']]]);

        $this->save($this->payload(
            ['mode' => 'link', 'url' => 'https://example.org/privacy'],
            ['mode' => 'content', 'content' => $doc],
        ))
            ->assertOk()
            ->assertJsonPath('message', 'Rechtliche Texte gespeichert.')
            ->assertJsonPath('privacy.mode', 'link')
            ->assertJsonPath('privacy.url', 'https://example.org/privacy')
            ->assertJsonPath('imprint.content.content.0.content.0.text', 'Impressum Text');
    }

    public function test_the_url_is_required_in_link_mode(): void
    {
        $response = $this->save($this->payload(['mode' => 'link', 'url' => '']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['privacy.url']);

        $this->assertSame('Bitte gib eine URL an.', $response->json('errors')['privacy.url'][0]);

        $this->save($this->payload(['mode' => 'link', 'url' => '   ']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['privacy.url']);
    }

    public function test_the_url_may_be_empty_in_content_mode(): void
    {
        $this->save($this->payload(['mode' => 'content', 'url' => '']))->assertOk();
    }

    public function test_only_http_urls_are_accepted(): void
    {
        foreach (['javascript:alert(1)', 'ftp://example.org', 'example.org', 'https://exa mple.org'] as $url) {
            $this->save($this->payload([], ['mode' => 'link', 'url' => $url]))
                ->assertUnprocessable()
                ->assertJsonValidationErrors(['imprint.url']);
        }
    }

    public function test_an_unknown_mode_is_rejected(): void
    {
        $this->save($this->payload(['mode' => 'none']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['privacy.mode']);
    }

    public function test_content_is_sanitized(): void
    {
        $doc = RichText::doc(['type' => 'paragraph', 'content' => [[
            'type' => 'text',
            'text' => 'Klick',
            'marks' => [['type' => 'link', 'attrs' => ['href' => 'javascript:alert(1)']]],
        ]]]);

        $response = $this->save($this->payload(['content' => $doc]))->assertOk();

        $this->assertStringNotContainsString('javascript', (string) json_encode($response->json('privacy.content')));
    }

    public function test_switching_the_mode_keeps_the_other_modes_data(): void
    {
        $doc = RichText::doc(['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Text']]]);

        $this->save($this->payload(['mode' => 'link', 'url' => 'https://example.org', 'content' => $doc]))
            ->assertOk()
            ->assertJsonPath('privacy.mode', 'link')
            ->assertJsonPath('privacy.content.content.0.content.0.text', 'Text');
    }
}
