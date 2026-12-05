<?php

namespace Taily\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Taily\Models\Animal;
use Taily\Models\AnimalType;
use Taily\Models\User;
use Taily\Support\UploadLimits;
use Taily\Tests\TestCase;

class AnimalDocumentTest extends TestCase
{
    use RefreshDatabase;

    private function animal(bool $publish = false): Animal
    {
        $dogs = AnimalType::create(['title' => 'Hund']);

        return Animal::create(['animal_type_id' => $dogs->id, 'name' => 'Bello', 'gender' => 'male', 'do_publish' => $publish]);
    }

    private function pdf(string $name = 'impfpass.pdf'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n");
    }

    private function upload(Animal $animal, UploadedFile $file, bool $authenticated = true)
    {
        $request = $authenticated
            ? $this->actingAs(User::factory()->create(['name' => 'Tester', 'email' => 'tester'.uniqid().'@example.com']))
            : $this;

        return $request
            ->withHeader('referer', 'http://localhost')
            ->post("/internal/animals/{$animal->id}/documents", ['file' => $file], ['Accept' => 'application/json']);
    }

    public function test_pdf_can_be_uploaded(): void
    {
        Storage::fake('animal-documents');
        $animal = $this->animal();

        $response = $this->upload($animal, $this->pdf())->assertCreated();

        $response->assertJsonPath('data.name', 'impfpass.pdf')
            ->assertJsonPath('data.mime_type', 'application/pdf');
        $this->assertCount(1, $animal->fresh()->getMedia('documents'));
    }

    public function test_image_can_be_uploaded(): void
    {
        Storage::fake('animal-documents');

        $this->upload($this->animal(), UploadedFile::fake()->image('scan.jpg'))->assertCreated();
    }

    public function test_untrusted_formats_are_rejected(): void
    {
        Storage::fake('animal-documents');
        $animal = $this->animal();

        $files = [
            UploadedFile::fake()->create('v.mp4', 10, 'video/mp4'),
            UploadedFile::fake()->create('x.exe', 10, 'application/x-msdownload'),
            UploadedFile::fake()->createWithContent('x.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
            UploadedFile::fake()->createWithContent('x.html', '<html><script>alert(1)</script></html>'),
        ];

        foreach ($files as $file) {
            $this->upload($animal, $file)->assertUnprocessable()->assertJsonValidationErrors('file');
        }

        $this->assertCount(0, $animal->fresh()->getMedia('documents'));
    }

    public function test_oversize_file_is_rejected(): void
    {
        Storage::fake('animal-documents');

        $this->upload($this->animal(), UploadedFile::fake()->create('big.pdf', UploadLimits::DOCUMENT_KB + 1, 'application/pdf'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('file');
    }

    public function test_upload_requires_authentication(): void
    {
        $this->upload($this->animal(), $this->pdf(), authenticated: false)->assertUnauthorized();
    }

    public function test_document_can_be_deleted(): void
    {
        Storage::fake('animal-documents');
        $animal = $this->animal();
        $media = $animal->addMedia($this->pdf())->toMediaCollection('documents');

        $this->actingAs(User::factory()->create(['name' => 'Tester', 'email' => 'tester'.uniqid().'@example.com']))
            ->withHeader('referer', 'http://localhost')
            ->deleteJson("/internal/animals/{$animal->id}/documents/{$media->uuid}")
            ->assertOk();

        $this->assertCount(0, $animal->fresh()->getMedia('documents'));
    }

    public function test_deleting_an_unknown_document_returns_not_found(): void
    {
        $animal = $this->animal();

        $this->actingAs(User::factory()->create(['name' => 'Tester', 'email' => 'tester'.uniqid().'@example.com']))
            ->withHeader('referer', 'http://localhost')
            ->deleteJson("/internal/animals/{$animal->id}/documents/00000000-0000-0000-0000-000000000000")
            ->assertNotFound();
    }

    public function test_animal_detail_lists_documents_with_signed_urls(): void
    {
        Storage::fake('animal-documents');
        $animal = $this->animal();
        $media = $animal->addMedia($this->pdf())->toMediaCollection('documents');

        $response = $this->actingAs(User::factory()->create(['name' => 'Tester', 'email' => 'tester'.uniqid().'@example.com']))
            ->withHeader('referer', 'http://localhost')
            ->getJson("/internal/animals/{$animal->id}")
            ->assertOk()
            ->assertJsonPath('documents.0.id', $media->uuid)
            ->assertJsonPath('documents.0.name', 'impfpass.pdf');

        $this->assertStringContainsString('signature=', $response->json('documents.0.url'));
        $this->assertStringContainsString('download=1', $response->json('documents.0.download_url'));
    }

    public function test_signed_urls_serve_inline_and_as_download(): void
    {
        Storage::fake('animal-documents');
        $animal = $this->animal();
        $animal->addMedia($this->pdf('Impfpaß Müller.pdf'))->toMediaCollection('documents');

        $user = User::factory()->create(['name' => 'Tester', 'email' => 'tester'.uniqid().'@example.com']);
        $detail = $this->actingAs($user)
            ->withHeader('referer', 'http://localhost')
            ->getJson("/internal/animals/{$animal->id}")
            ->assertOk();

        $inline = $this->actingAs($user)->get($detail->json('documents.0.url'))->assertOk();
        $this->assertStringNotContainsString('attachment', (string) $inline->headers->get('Content-Disposition'));

        $download = $this->actingAs($user)->get($detail->json('documents.0.download_url'))->assertOk();
        $disposition = (string) $download->headers->get('Content-Disposition');
        $this->assertStringContainsString('attachment', $disposition);
        $this->assertStringContainsString("filename*=utf-8''Impfpa%C3%9F-M%C3%BCller.pdf", $disposition);

        $tampered = str_replace('download=1', 'download=0', $detail->json('documents.0.download_url'));
        $this->actingAs($user)->get($tampered)->assertForbidden();
    }

    public function test_documents_are_not_exposed_by_the_public_animal_api(): void
    {
        Storage::fake('animal-documents');
        $animal = $this->animal(publish: true);
        $media = $animal->addMedia($this->pdf())->toMediaCollection('documents');

        Sanctum::actingAs(User::factory()->create(['name' => 'Tester', 'email' => 'tester@example.com']), ['animals:read:adoptable']);

        $body = $this->getJson('/api/animals')->assertOk()->getContent();
        $this->assertStringNotContainsString($media->uuid, $body);
    }

    public function test_documents_are_not_served_by_the_public_media_route(): void
    {
        Storage::fake('animal-documents');
        $media = $this->animal(publish: true)->addMedia($this->pdf())->toMediaCollection('documents');

        $this->getJson("/api/media/{$media->uuid}")->assertNotFound();
    }
}
