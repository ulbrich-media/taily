<?php

namespace Taily\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Taily\Enums\AdoptionStep;
use Taily\Enums\UserRole;
use Taily\Models\Adoption;
use Taily\Models\Animal;
use Taily\Models\AnimalType;
use Taily\Models\ContractSigningProcess;
use Taily\Models\ContractTemplate;
use Taily\Models\FieldDefinition;
use Taily\Models\FieldGroup;
use Taily\Models\Person;
use Taily\Models\User;
use Taily\Support\CaseFile\CaseFileService;
use Taily\Support\ContractPdfService;
use Taily\Support\ContractTemplateService;
use Taily\Support\RichText\RichText;
use Taily\Tests\TestCase;

class ContractTemplateTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private AnimalType $dogs;

    private AnimalType $cats;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['name' => 'Ada Admin', 'email' => 'ada@example.com', 'role' => UserRole::ADMIN]);
        $this->dogs = $this->type('Hund');
        $this->cats = $this->type('Katze');

        // Only the dog catalogue asks for an ID card number.
        $group = FieldGroup::where('animal_type_id', $this->dogs->id)->value('id');
        $this->as($this->admin)->postJson("/internal/field-groups/{$group}/fields", [
            'key' => 'id_card_number', 'type' => 'text', 'label' => 'Ausweisnummer', 'collect_at' => 'contract',
        ])->assertCreated();
        $this->as($this->admin)->postJson("/internal/field-groups/{$group}/fields", [
            'key' => 'home_video', 'type' => 'video', 'label' => 'Hausvideo', 'collect_at' => 'application',
        ])->assertCreated();
    }

    public function test_an_admin_configures_a_template(): void
    {
        $response = $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->assertCreated();

        $this->assertSame('Schutzvertrag Hund', $response->json('data.name'));
        $this->assertSame(['id' => $this->dogs->id, 'title' => 'Hund'], $response->json('data.animal_type'));
        $this->assertSame([['key' => 'id_card_number', 'required' => true], ['key' => 'phone', 'required' => false]], $response->json('data.adopter_fields'));

        $id = $response->json('data.id');
        $this->as($this->admin)->putJson("/internal/contract-templates/{$id}", $this->payload(['title' => 'Übernahmevertrag']))
            ->assertOk()
            ->assertJsonPath('data.title', 'Übernahmevertrag');

        $this->as($this->admin)->postJson("/internal/contract-templates/{$id}/archive")->assertOk();
        $this->assertNotNull(ContractTemplate::find($id)->archived_at);
        $this->as($this->admin)->deleteJson("/internal/contract-templates/{$id}/archive")->assertOk();
        $this->assertNull(ContractTemplate::find($id)->archived_at);
    }

    public function test_every_user_reads_templates_but_only_admins_configure_them(): void
    {
        $user = User::factory()->create(['name' => 'Uwe User', 'email' => 'uwe@example.com', 'role' => UserRole::USER]);
        $id = $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->json('data.id');

        $this->as($user)->getJson('/internal/contract-templates')->assertOk()->assertJsonCount(1);
        $this->as($user)->getJson("/internal/contract-templates/{$id}")->assertOk();
        $this->as($user)->getJson('/internal/contract-templates/field-options')->assertOk();
        $this->as($user)->postJson('/internal/contract-templates', $this->payload())->assertForbidden();
        $this->as($user)->putJson("/internal/contract-templates/{$id}", $this->payload())->assertForbidden();
        $this->as($user)->postJson("/internal/contract-templates/{$id}/archive")->assertForbidden();
    }

    public function test_an_admin_previews_a_template_as_pdf_without_saving_anything(): void
    {
        $id = $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->json('data.id');
        $this->adoption($this->dogs);
        $adoptions = Adoption::count();
        $animals = Animal::count();
        $processes = ContractSigningProcess::count();
        $media = Media::count();

        $response = $this->as($this->admin)->get("/internal/contract-templates/{$id}/preview")->assertOk();

        $this->assertSame('application/pdf', $response->headers->get('Content-Type'));
        $this->assertStringStartsWith('%PDF', $response->getContent());
        $this->assertSame($adoptions, Adoption::count());
        $this->assertSame($animals, Animal::count());
        $this->assertSame($processes, ContractSigningProcess::count());
        $this->assertSame($media, Media::count());
    }

    public function test_the_preview_works_without_animals_and_without_a_person(): void
    {
        $id = $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->json('data.id');

        $this->assertNull($this->admin->person);
        $this->assertSame(0, Animal::count());
        $this->as($this->admin)->get("/internal/contract-templates/{$id}/preview")->assertOk();
    }

    public function test_the_preview_follows_the_templates_catalogue_with_no_animal_or_one_of_another_type(): void
    {
        $template = ContractTemplate::findOrFail($this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->json('data.id'));
        $pdf = app(ContractPdfService::class);
        $service = app(ContractTemplateService::class);

        $adopterValues = function () use ($pdf, $service, $template) {
            $printout = $service->printout($template, $pdf->previewAdoption($template, $this->admin), true);

            return collect($printout['sections']['adopter'])->pluck('value', 'label');
        };

        // No animal at all.
        $values = $adopterValues();
        $this->assertContains('Max', $values->all());
        $this->assertContains('Mustermann', $values->all());
        $this->assertContains('max.mustermann@example.com', $values->all());
        $this->assertSame('[Ausweisnummer]', $values['Ausweisnummer']);

        // Only an animal of another type.
        Animal::create(['animal_type_id' => $this->cats->id, 'name' => 'Minka', 'gender' => 'female']);
        $values = $adopterValues();
        $this->assertContains('Mustermann', $values->all());
        $this->assertSame('[Ausweisnummer]', $values['Ausweisnummer']);
        $this->assertSame($this->cats->id, Animal::firstOrFail()->animal_type_id);
    }

    public function test_the_preview_uses_the_signed_in_person_as_mediator_and_placeholders_for_gaps(): void
    {
        $template = ContractTemplate::findOrFail($this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->json('data.id'));
        $pdf = app(ContractPdfService::class);
        $service = app(ContractTemplateService::class);
        $mediator = fn () => collect($service->printout($template, $pdf->previewAdoption($template, $this->admin->fresh()), true)['sections']['mediator'])->pluck('value', 'label');

        // Without a Person everything is a placeholder.
        $this->assertSame('[E-Mail]', $mediator()['E-Mail']);

        // With a Person: its values are printed, a missing one stays a placeholder.
        $this->admin->update(['person_id' => Person::create(['first_name' => 'Mia', 'last_name' => 'Vermittlerin'])->id]);
        $values = $mediator();
        $this->assertContains('Mia Vermittlerin', $values->all());
        $this->assertSame('[E-Mail]', $values['E-Mail']);
    }

    public function test_only_admins_preview_a_template(): void
    {
        $user = User::factory()->create(['name' => 'Uwe User', 'email' => 'uwe@example.com', 'role' => UserRole::USER]);
        $id = $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->json('data.id');

        $this->as($user)->getJson("/internal/contract-templates/{$id}/preview")->assertForbidden();
        $this->app['auth']->forgetGuards();
        $this->getJson("/internal/contract-templates/{$id}/preview")->assertUnauthorized();
    }

    public function test_a_preview_prints_placeholders_for_empty_values_only(): void
    {
        $template = ContractTemplate::findOrFail($this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->json('data.id'));
        $adoption = $this->adoption($this->dogs);
        $service = app(ContractTemplateService::class);

        $labels = fn (array $printout) => collect($printout['sections']['animal'])->pluck('value', 'label');

        $plain = $labels($service->printout($template, $adoption));
        $preview = $labels($service->printout($template, $adoption, true));

        $this->assertCount(0, $plain->filter(fn ($value) => $value === ''));
        $this->assertTrue($preview->count() >= $plain->count());
        $this->assertTrue($preview->contains(fn ($value) => str_starts_with($value, '[')));
    }

    public function test_the_list_can_be_filtered_by_animal_type(): void
    {
        $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->assertCreated();
        $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload([
            'name' => 'Schutzvertrag Katze',
            'animal_type_id' => $this->cats->id,
            'adopter_fields' => [],
        ]))->assertCreated();

        $this->as($this->admin)->getJson('/internal/contract-templates')->assertOk()->assertJsonCount(2);
        $this->as($this->admin)->getJson("/internal/contract-templates?animal_type_id={$this->cats->id}")
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.name', 'Schutzvertrag Katze');
    }

    public function test_a_template_only_prints_known_fields(): void
    {
        $store = fn (array $overrides) => $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload($overrides));

        $store(['animal_fields' => [['key' => 'mediator.email', 'required' => true]]])
            ->assertUnprocessable()->assertJsonValidationErrors('animal_fields.0.key');
        // Fixed fields are always printed and can't be configured.
        foreach (['animal_fields' => 'animal.photo', 'mediator_fields' => 'mediator.full_name', 'adopter_fields' => 'email'] as $section => $key) {
            $store([$section => [['key' => $key, 'required' => false]]])
                ->assertUnprocessable()->assertJsonValidationErrors("{$section}.0.key");
        }
        $store(['mediator_fields' => [['key' => 'mediator.shoe_size', 'required' => true]]])
            ->assertUnprocessable()->assertJsonValidationErrors('mediator_fields.0.key');
        // Files can't be printed.
        $store(['adopter_fields' => [['key' => 'home_video', 'required' => true]]])
            ->assertUnprocessable()->assertJsonValidationErrors('adopter_fields.0.key');
        $store(['animal_type_id' => null])
            ->assertUnprocessable()->assertJsonValidationErrors('animal_type_id');

        // The cat catalogue has no ID card number, so a cat template can't print it.
        $store(['animal_type_id' => $this->cats->id])
            ->assertUnprocessable()->assertJsonValidationErrors('adopter_fields.0.key');
    }

    public function test_field_options_list_the_printable_catalogue_fields_per_animal_type(): void
    {
        $options = $this->as($this->admin)->getJson('/internal/contract-templates/field-options')->assertOk();

        $this->assertContains('animal.tasso_id', array_column($options->json('animal'), 'key'));
        $this->assertContains('mediator.organization', array_column($options->json('mediator'), 'key'));

        $dogFields = array_column(collect($options->json('adopter'))->firstWhere('animal_type_id', $this->dogs->id)['fields'], 'key');
        $this->assertContains('id_card_number', $dogFields);
        $this->assertContains('date_of_birth', $dogFields);
        $this->assertNotContains('home_video', $dogFields);

        // Fixed fields are listed apart and can't be picked.
        $this->assertNotContains('address', $dogFields);
        $this->assertNotContains('animal.photo', array_column($options->json('animal'), 'key'));
        $this->assertSame(['key' => 'animal.photo', 'required' => false, 'label' => 'Foto des Tieres'], $options->json('fixed.animal.1'));
        $this->assertSame(['first_name', 'last_name', 'email', 'address'], array_column($options->json('fixed.adopter'), 'key'));
    }

    public function test_required_fields_become_contract_requirements_of_the_templates_animal_type_only(): void
    {
        $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload([
            'animal_fields' => [['key' => 'animal.tasso_id', 'required' => true], ['key' => 'animal.color', 'required' => false]],
        ]))->assertCreated();

        // A fresh service each time: it remembers the requirements per animal type.
        $contract = fn (Adoption $adoption) => array_column(
            app(CaseFileService::class)->checklist($adoption, AdoptionStep::CONTRACT)->toArray()['items'],
            'key',
        );

        $dogItems = $contract($this->adoption($this->dogs));
        $this->assertContains('animal.tasso_id', $dogItems);
        $this->assertContains('id_card_number', $dogItems);
        $this->assertNotContains('animal.color', $dogItems);
        $this->assertNotContains('phone', $dogItems);

        $this->assertNotContains('animal.tasso_id', $contract($this->adoption($this->cats)));

        // An archived template requires nothing.
        ContractTemplate::query()->update(['archived_at' => now()]);
        $this->assertNotContains('animal.tasso_id', $contract($this->adoption($this->dogs)));
    }

    public function test_a_printed_field_cannot_be_archived(): void
    {
        $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload())->assertCreated();
        $field = FieldDefinition::where('animal_type_id', $this->dogs->id)->where('key', 'id_card_number')->firstOrFail();

        $this->as($this->admin)->postJson("/internal/field-definitions/{$field->id}/archive")
            ->assertUnprocessable()
            ->assertJsonValidationErrors('field');
    }

    public function test_generation_is_blocked_only_by_required_fields_of_the_chosen_template(): void
    {
        $template = $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload([
            'adopter_fields' => [['key' => 'phone', 'required' => false]],
            'animal_fields' => [],
            'mediator_fields' => [],
        ]))->assertCreated()->json('data.id');
        $adoption = $this->adoption($this->dogs);
        $this->fillFixedFields($adoption);

        // The phone is missing but optional for this template.
        $this->as($this->admin)->getJson("/internal/adoptions/{$adoption->id}/contract/generate?template={$template}")->assertOk();
    }

    public function test_fixed_fields_block_generation_and_cannot_be_waived(): void
    {
        $template = $this->as($this->admin)->postJson('/internal/contract-templates', $this->payload([
            'animal_fields' => [], 'mediator_fields' => [], 'adopter_fields' => [],
        ]))->assertCreated()->json('data.id');
        $adoption = $this->adoption($this->dogs);

        $message = $this->as($this->admin)->getJson("/internal/adoptions/{$adoption->id}/contract/generate?template={$template}")
            ->assertUnprocessable()
            ->json('errors.template.0');
        $this->assertStringContainsString('Vermittler:in', $message);
        $this->assertStringContainsString('E-Mail', $message);
        $this->assertStringContainsString('Anschrift', $message);
        // The animal's photo is printed when there is one, but never required.
        $this->assertStringNotContainsString('Foto', $message);

        $this->as($this->admin)->putJson("/internal/adoptions/{$adoption->id}/requirements/address", ['waived' => true])
            ->assertUnprocessable()->assertJsonValidationErrors('required_for');
        $this->as($this->admin)->putJson("/internal/adoptions/{$adoption->id}/requirements/address", ['waived' => false, 'required_for' => 'transport'])
            ->assertUnprocessable()->assertJsonValidationErrors('required_for');
        // Requiring it earlier is fine.
        $this->as($this->admin)->putJson("/internal/adoptions/{$adoption->id}/requirements/address", ['waived' => false, 'required_for' => 'pre_inspection'])
            ->assertOk();

        $this->fillFixedFields($adoption);
        $this->as($this->admin)->getJson("/internal/adoptions/{$adoption->id}/contract/generate?template={$template}")->assertOk();
    }

    private function fillFixedFields(Adoption $adoption): void
    {
        $adoption->update([
            'mediator_id' => Person::create(['first_name' => 'Maria', 'last_name' => 'Vermittlerin'])->id,
            'applicant_email' => 'anna@example.com',
            'applicant_street_line' => 'Hauptstraße 1',
            'applicant_postal_code' => '12345',
            'applicant_city' => 'Musterstadt',
        ]);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return $overrides + [
            'name' => 'Schutzvertrag Hund',
            'title' => 'Schutzvertrag',
            'body' => RichText::doc(RichText::heading('Bedingungen'), RichText::paragraph('Das Tier wird artgerecht gehalten.')),
            'animal_type_id' => $this->dogs->id,
            'animal_fields' => [['key' => 'animal.breed', 'required' => true]],
            'mediator_fields' => [['key' => 'mediator.email', 'required' => false]],
            'adopter_fields' => [['key' => 'id_card_number', 'required' => true], ['key' => 'phone', 'required' => false]],
        ];
    }

    private function adoption(AnimalType $type): Adoption
    {
        $animal = Animal::create(['animal_type_id' => $type->id, 'name' => 'Bello', 'gender' => 'male']);

        return Adoption::create([
            'animal_id' => $animal->id,
            ...Adoption::applicantDataFrom($__applicant = Person::create(['first_name' => 'Anna', 'last_name' => 'Übernehmerin'])),
            'applicant_person_id' => $__applicant->id,
            'contract_signed' => false,
        ]);
    }

    private function type(string $title): AnimalType
    {
        $this->as($this->admin)->postJson('/internal/animal-types', ['title' => $title])->assertCreated();

        return AnimalType::where('title', $title)->firstOrFail();
    }

    private function as(User $user): self
    {
        return $this->actingAs($user)->withHeader('referer', 'http://localhost');
    }
}
