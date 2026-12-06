<?php

namespace Taily\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Taily\Models\InstanceSetting;
use Taily\Support\RichText\RichText;
use Taily\Tests\TestCase;

class PublicLegalTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_default_is_content_mode_without_content(): void
    {
        $this->getJson('/internal/legal/privacy')
            ->assertOk()
            ->assertExactJson(['mode' => 'content', 'url' => null, 'content' => null]);
    }

    public function test_content_mode_serves_the_content_only(): void
    {
        $doc = RichText::doc(['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Hallo']]]);

        InstanceSetting::create(['key' => 'legal.imprint', 'value' => [
            'mode' => 'content',
            'url' => 'https://example.org/old',
            'content' => $doc,
        ]]);

        $this->getJson('/internal/legal/imprint')
            ->assertOk()
            ->assertJsonPath('mode', 'content')
            ->assertJsonPath('url', null)
            ->assertJsonPath('content.content.0.content.0.text', 'Hallo');
    }

    public function test_link_mode_serves_the_url_only(): void
    {
        $doc = RichText::doc(['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Hallo']]]);

        InstanceSetting::create(['key' => 'legal.privacy', 'value' => [
            'mode' => 'link',
            'url' => 'https://example.org/privacy',
            'content' => $doc,
        ]]);

        $this->getJson('/internal/legal/privacy')
            ->assertOk()
            ->assertExactJson(['mode' => 'link', 'url' => 'https://example.org/privacy', 'content' => null]);
    }

    public function test_an_unknown_document_is_not_found(): void
    {
        $this->getJson('/internal/legal/cookies')->assertNotFound();
    }
}
