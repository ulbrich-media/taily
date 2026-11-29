<?php

namespace Taily\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Taily\Enums\UserRole;
use Taily\Models\Adoption;
use Taily\Models\AdoptionFieldValue;
use Taily\Models\Animal;
use Taily\Models\AnimalType;
use Taily\Models\FieldDefinition;
use Taily\Models\FieldGroup;
use Taily\Models\Person;
use Taily\Models\User;
use Taily\Tests\TestCase;

class FieldCatalogueTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['name' => 'Ada Admin', 'email' => 'ada@example.com', 'role' => UserRole::ADMIN]);
    }

    public function test_a_new_animal_type_starts_with_the_built_in_fields(): void
    {
        $this->as($this->admin)->postJson('/internal/animal-types', ['title' => 'Kaninchen'])->assertCreated();
        $rabbits = AnimalType::where('title', 'Kaninchen')->firstOrFail();

        $catalogue = $this->as($this->admin)->getJson("/internal/animal-types/{$rabbits->id}/catalogue")->assertOk();

        $this->assertSame(['Über dich'], array_column($catalogue->json('groups'), 'title'));
        $this->assertSame(
            ['first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'address'],
            array_column($catalogue->json('groups.0.fields'), 'key'),
        );
        $this->assertTrue($catalogue->json('groups.0.fields.0.built_in'));
    }

    public function test_groups_and_fields_are_configured_per_animal_type(): void
    {
        $dogs = $this->type('Hund');
        $cats = $this->type('Katze');

        $group = $this->as($this->admin)->postJson("/internal/animal-types/{$dogs->id}/field-groups", ['title' => 'Ankunft'])
            ->assertCreated()->json('data.groups.1.id');

        $this->as($this->admin)->postJson("/internal/field-groups/{$group}/fields", [
            'key' => 'harness_photo', 'type' => 'photo', 'label' => 'Foto Sicherheitsgeschirr',
            'collect_at' => 'transport', 'required_for' => 'transport', 'requires_review' => true,
        ])->assertCreated();

        // The same key is free on another animal type.
        $catGroup = FieldGroup::where('animal_type_id', $cats->id)->value('id');
        $this->as($this->admin)->postJson("/internal/field-groups/{$catGroup}/fields", [
            'key' => 'harness_photo', 'type' => 'photo', 'label' => 'Foto Transportbox', 'collect_at' => 'transport',
        ])->assertCreated();

        $this->assertSame(2, FieldDefinition::where('key', 'harness_photo')->count());
        $this->as($this->admin)->postJson("/internal/field-groups/{$group}/fields", [
            'key' => 'harness_photo', 'type' => 'text', 'label' => 'Doppelt', 'collect_at' => 'application',
        ])->assertUnprocessable()->assertJsonValidationErrors('key');
    }

    public function test_a_field_definition_is_validated(): void
    {
        $dogs = $this->type('Hund');
        $group = FieldGroup::where('animal_type_id', $dogs->id)->value('id');
        $create = fn (array $data) => $this->as($this->admin)->postJson("/internal/field-groups/{$group}/fields", $data + [
            'label' => 'Feld', 'collect_at' => 'application',
        ]);

        $create(['key' => 'Bad Key', 'type' => 'text'])->assertJsonValidationErrors('key');
        $create(['key' => 'email', 'type' => 'text'])->assertJsonValidationErrors('key');
        $create(['key' => 'address_2', 'type' => 'address'])->assertJsonValidationErrors('type');
        $create(['key' => 'housing', 'type' => 'select'])->assertJsonValidationErrors('options.choices');
        $create(['key' => 'too_early', 'type' => 'text', 'collect_at' => 'contract', 'required_for' => 'application'])
            ->assertJsonValidationErrors('required_for');
        $create(['key' => 'hint', 'type' => 'info', 'required_for' => 'application'])->assertJsonValidationErrors('required_for');
    }

    public function test_choice_validation_messages_are_german(): void
    {
        $dogs = $this->type('Hund');
        $group = FieldGroup::where('animal_type_id', $dogs->id)->value('id');
        $create = fn (array $choices) => $this->as($this->admin)->postJson("/internal/field-groups/{$group}/fields", [
            'label' => 'Feld', 'collect_at' => 'application', 'key' => 'housing', 'type' => 'select',
            'options' => ['choices' => $choices],
        ]);

        $create([['value' => '', 'label' => 'Wohnung']])
            ->assertJsonValidationErrors(['options.choices.0.value' => 'Jede Auswahlmöglichkeit braucht einen Wert.']);
        $create([['value' => 'apartment', 'label' => '']])
            ->assertJsonValidationErrors(['options.choices.0.label' => 'Jede Auswahlmöglichkeit braucht eine Bezeichnung.']);
        $create([['value' => 'a', 'label' => 'A'], ['value' => 'a', 'label' => 'B']])
            ->assertJsonValidationErrors(['options.choices.0.value' => 'Jeder Wert darf nur einmal vorkommen.']);
        $create([['value' => str_repeat('a', 65), 'label' => 'A']])
            ->assertJsonValidationErrors(['options.choices.0.value' => 'Ein Wert darf höchstens 64 Zeichen lang sein.']);
    }

    public function test_a_condition_depends_on_an_earlier_yes_no_or_choice_field(): void
    {
        $dogs = $this->type('Hund');
        $group = FieldGroup::where('animal_type_id', $dogs->id)->value('id');
        $create = fn (array $data) => $this->as($this->admin)->postJson("/internal/field-groups/{$group}/fields", $data + ['collect_at' => 'application']);

        $create(['key' => 'has_garden', 'type' => 'boolean', 'label' => 'Garten'])->assertCreated();
        $create(['key' => 'housing', 'type' => 'select', 'label' => 'Wohnform', 'options' => ['choices' => [
            ['value' => 'apartment', 'label' => 'Wohnung'], ['value' => 'house', 'label' => 'Haus'],
        ]]])->assertCreated();

        $create(['key' => 'garden_size', 'type' => 'integer', 'label' => 'Gartengröße', 'condition' => ['field' => 'has_garden', 'equals' => true]])
            ->assertCreated();
        $this->assertEquals(['field' => 'has_garden', 'equals' => true], FieldDefinition::where('key', 'garden_size')->value('condition'));
        $create(['key' => 'landlord', 'type' => 'boolean', 'label' => 'Vermieter', 'condition' => ['field' => 'housing', 'in' => ['apartment']]])
            ->assertCreated();
        $this->assertEquals(['field' => 'housing', 'in' => ['apartment']], FieldDefinition::where('key', 'landlord')->value('condition'));
        // Only the operator that fits the controlling field is kept.
        $create(['key' => 'balcony', 'type' => 'boolean', 'label' => 'Balkon', 'condition' => ['field' => 'housing', 'in' => ['apartment'], 'equals' => ['x' => 1]]])
            ->assertCreated();
        $this->assertEquals(['field' => 'housing', 'in' => ['apartment']], FieldDefinition::where('key', 'balcony')->value('condition'));

        $create(['key' => 'bad_1', 'type' => 'text', 'label' => 'x', 'condition' => ['field' => 'garden_size', 'equals' => 1]])
            ->assertJsonValidationErrors('condition.field');
        $create(['key' => 'bad_2', 'type' => 'text', 'label' => 'x', 'condition' => ['field' => 'housing', 'in' => ['castle']]])
            ->assertJsonValidationErrors('condition.in');
        $create(['key' => 'bad_3', 'type' => 'text', 'label' => 'x', 'condition' => ['field' => 'has_garden', 'equals' => 'yes']])
            ->assertJsonValidationErrors('condition.equals');

        // Moving the controlling field below the dependent one is refused on the next save.
        $hasGarden = FieldDefinition::where('key', 'has_garden')->firstOrFail();
        $gardenSize = FieldDefinition::where('key', 'garden_size')->firstOrFail();
        $hasGarden->update(['position' => 99]);
        $this->as($this->admin)->putJson("/internal/field-definitions/{$gardenSize->id}", [
            'label' => 'Gartengröße', 'collect_at' => 'application', 'condition' => ['field' => 'has_garden', 'equals' => true],
        ])->assertJsonValidationErrors('condition.field');
    }

    public function test_key_and_type_are_fixed_and_built_ins_stay_built_in(): void
    {
        $dogs = $this->type('Hund');
        $email = FieldDefinition::where('animal_type_id', $dogs->id)->where('key', 'email')->firstOrFail();
        $dateOfBirth = FieldDefinition::where('animal_type_id', $dogs->id)->where('key', 'date_of_birth')->firstOrFail();

        $this->as($this->admin)->putJson("/internal/field-definitions/{$dateOfBirth->id}", [
            'key' => 'birthday', 'type' => 'text', 'label' => 'Geburtstag',
            'collect_at' => 'contract', 'required_for' => 'contract', 'visible_to_inspector' => false,
        ])->assertOk();

        $dateOfBirth->refresh();
        $this->assertSame(['date_of_birth', 'date', 'Geburtstag', 'contract'], [
            $dateOfBirth->key, $dateOfBirth->type->value, $dateOfBirth->label, $dateOfBirth->collect_at->value,
        ]);
        $this->assertFalse($dateOfBirth->visible_to_inspector);

        $this->as($this->admin)->putJson("/internal/field-definitions/{$email->id}", [
            'label' => 'E-Mail', 'collect_at' => 'application', 'required_for' => 'contract',
        ])->assertJsonValidationErrors('required_for');

        $this->as($this->admin)->postJson("/internal/field-definitions/{$email->id}/archive")->assertUnprocessable();
    }

    public function test_archiving_keeps_values_and_refuses_while_others_depend_on_the_field(): void
    {
        $dogs = $this->type('Hund');
        $group = FieldGroup::where('animal_type_id', $dogs->id)->value('id');
        $hasGarden = $this->field($group, 'has_garden', 'boolean');
        $gardenSize = $this->field($group, 'garden_size', 'integer', ['condition' => ['field' => 'has_garden', 'equals' => true]]);

        $this->as($this->admin)->postJson("/internal/field-definitions/{$hasGarden->id}/archive")
            ->assertUnprocessable()->assertJsonValidationErrors('field');

        $this->as($this->admin)->postJson("/internal/field-definitions/{$gardenSize->id}/archive")->assertOk();
        $this->assertNotNull($gardenSize->fresh()->archived_at);

        $this->as($this->admin)->deleteJson("/internal/field-definitions/{$gardenSize->id}/archive")->assertOk();
        $this->assertNull($gardenSize->fresh()->archived_at);
    }

    public function test_the_whole_catalogue_is_reordered_at_once_and_conditions_stay_below(): void
    {
        $dogs = $this->type('Hund');
        $about = FieldGroup::where('animal_type_id', $dogs->id)->firstOrFail();
        $home = FieldGroup::create(['animal_type_id' => $dogs->id, 'title' => 'Wohnsituation', 'position' => 1]);
        $hasGarden = $this->field($home->id, 'has_garden', 'boolean');
        $gardenSize = $this->field($home->id, 'garden_size', 'integer', ['condition' => ['field' => 'has_garden', 'equals' => true]]);
        $aboutIds = FieldDefinition::where('field_group_id', $about->id)->orderBy('position')->pluck('id')->all();

        // Sections swapped, the garden size moved into the other section, below its controller.
        $this->as($this->admin)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => [
            ['id' => $home->id, 'field_ids' => [$hasGarden->id]],
            ['id' => $about->id, 'field_ids' => [...$aboutIds, $gardenSize->id]],
        ]])->assertOk()->assertJsonPath('data.groups.0.title', 'Wohnsituation');

        $this->assertSame($about->id, $gardenSize->fresh()->field_group_id);

        // A conditional field above its controller is refused.
        $this->as($this->admin)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => [
            ['id' => $about->id, 'field_ids' => [...$aboutIds, $gardenSize->id]],
            ['id' => $home->id, 'field_ids' => [$hasGarden->id]],
        ]])->assertUnprocessable()->assertJsonValidationErrors('groups');

        // Every field has to be given, exactly once.
        $this->as($this->admin)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => [
            ['id' => $home->id, 'field_ids' => [$hasGarden->id]],
            ['id' => $about->id, 'field_ids' => $aboutIds],
        ]])->assertUnprocessable();
        $this->as($this->admin)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => [
            ['id' => $home->id, 'field_ids' => [$hasGarden->id, $hasGarden->id]],
            ['id' => $about->id, 'field_ids' => [...$aboutIds, $gardenSize->id]],
        ]])->assertUnprocessable();

        // The keys are the order, so they have to be a list: keys 1, 0 would
        // pass the check in one order and be saved in the other.
        $this->as($this->admin)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => [
            ['id' => $home->id, 'field_ids' => [$hasGarden->id]],
            ['id' => $about->id, 'field_ids' => [1 => $gardenSize->id, 0 => $aboutIds[0], ...array_combine(range(2, count($aboutIds)), array_slice($aboutIds, 1))]],
        ]])->assertUnprocessable()->assertJsonValidationErrors('groups.1.field_ids');
        $this->as($this->admin)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => [
            1 => ['id' => $about->id, 'field_ids' => [...$aboutIds, $gardenSize->id]],
            0 => ['id' => $home->id, 'field_ids' => [$hasGarden->id]],
        ]])->assertUnprocessable()->assertJsonValidationErrors('groups');

        // Sections of another animal type don't belong in it.
        $catGroup = FieldGroup::where('animal_type_id', $this->type('Katze')->id)->value('id');
        $this->as($this->admin)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => [
            ['id' => $catGroup, 'field_ids' => [$hasGarden->id]],
            ['id' => $about->id, 'field_ids' => [...$aboutIds, $gardenSize->id]],
        ]])->assertUnprocessable();
    }

    public function test_archived_fields_are_part_of_the_order_but_not_of_the_condition_check(): void
    {
        $dogs = $this->type('Hund');
        $about = FieldGroup::where('animal_type_id', $dogs->id)->firstOrFail();
        $hasGarden = $this->field($about->id, 'has_garden', 'boolean');
        $gardenSize = $this->field($about->id, 'garden_size', 'integer', ['condition' => ['field' => 'has_garden', 'equals' => true]]);
        $this->as($this->admin)->postJson("/internal/field-definitions/{$gardenSize->id}/archive")->assertOk();
        $otherIds = FieldDefinition::where('field_group_id', $about->id)
            ->whereNotIn('id', [$hasGarden->id, $gardenSize->id])->orderBy('position')->pluck('id')->all();

        // Archived, so it may stand above the field its condition depends on.
        $this->as($this->admin)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => [
            ['id' => $about->id, 'field_ids' => [$gardenSize->id, ...$otherIds, $hasGarden->id]],
        ]])->assertOk();

        // But it can't be left out.
        $this->as($this->admin)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => [
            ['id' => $about->id, 'field_ids' => [...$otherIds, $hasGarden->id]],
        ]])->assertUnprocessable();
    }

    public function test_only_empty_groups_can_be_deleted(): void
    {
        $dogs = $this->type('Hund');
        $about = FieldGroup::where('animal_type_id', $dogs->id)->firstOrFail();
        $home = FieldGroup::create(['animal_type_id' => $dogs->id, 'title' => 'Wohnsituation', 'position' => 1]);

        $this->as($this->admin)->deleteJson("/internal/field-groups/{$about->id}")->assertUnprocessable();
        $this->as($this->admin)->deleteJson("/internal/field-groups/{$home->id}")->assertOk();
    }

    public function test_a_field_can_move_to_another_group(): void
    {
        $dogs = $this->type('Hund');
        $about = FieldGroup::where('animal_type_id', $dogs->id)->firstOrFail();
        $contract = FieldGroup::create(['animal_type_id' => $dogs->id, 'title' => 'Für den Vertrag', 'position' => 1]);
        $dateOfBirth = FieldDefinition::where('field_group_id', $about->id)->where('key', 'date_of_birth')->firstOrFail();

        $this->as($this->admin)->putJson("/internal/field-definitions/{$dateOfBirth->id}", [
            'label' => 'Geburtsdatum', 'collect_at' => 'contract', 'required_for' => 'contract', 'field_group_id' => $contract->id,
        ])->assertOk()->assertJsonPath('data.groups.1.fields.0.key', 'date_of_birth');

        $foreign = FieldGroup::where('animal_type_id', $this->type('Katze')->id)->value('id');
        $this->as($this->admin)->putJson("/internal/field-definitions/{$dateOfBirth->id}", [
            'label' => 'Geburtsdatum', 'collect_at' => 'contract', 'field_group_id' => $foreign,
        ])->assertJsonValidationErrors('field_group_id');
    }

    public function test_a_catalogue_can_be_copied_until_it_holds_adoption_data(): void
    {
        $dogs = $this->type('Hund');
        $cats = $this->type('Katze');
        $group = FieldGroup::where('animal_type_id', $dogs->id)->value('id');
        $this->field($group, 'has_garden', 'boolean');
        $this->field($group, 'garden_size', 'integer', ['condition' => ['field' => 'has_garden', 'equals' => true]]);

        $this->as($this->admin)->postJson("/internal/animal-types/{$cats->id}/catalogue/copy", ['from_animal_type_id' => $dogs->id])->assertOk();

        $catFields = FieldDefinition::where('animal_type_id', $cats->id)->pluck('condition', 'key');
        $this->assertSame(['field' => 'has_garden', 'equals' => true], $catFields['garden_size']);
        $this->assertSame(8, $catFields->count());

        $adoption = Adoption::create([
            'animal_id' => Animal::create(['animal_type_id' => $cats->id, 'name' => 'Mimi', 'gender' => 'female'])->id,
            ...Adoption::applicantDataFrom($__applicant = Person::create(['first_name' => 'Anna', 'last_name' => 'A'])),
            'applicant_person_id' => $__applicant->id,
        ]);
        AdoptionFieldValue::create([
            'adoption_id' => $adoption->id,
            'field_definition_id' => FieldDefinition::where('animal_type_id', $cats->id)->where('key', 'has_garden')->value('id'),
            'value' => true,
        ]);

        $this->as($this->admin)->postJson("/internal/animal-types/{$cats->id}/catalogue/copy", ['from_animal_type_id' => $dogs->id])
            ->assertJsonValidationErrors('from_animal_type_id');
    }

    public function test_only_admins_change_the_catalogue(): void
    {
        $dogs = $this->type('Hund');
        $user = User::factory()->create(['name' => 'Uwe User', 'email' => 'uwe@example.com', 'role' => UserRole::USER]);

        $this->as($user)->getJson("/internal/animal-types/{$dogs->id}/catalogue")->assertOk();
        $this->as($user)->postJson("/internal/animal-types/{$dogs->id}/field-groups", ['title' => 'X'])->assertForbidden();
        $this->as($user)->putJson("/internal/animal-types/{$dogs->id}/catalogue/order", ['groups' => []])->assertForbidden();
    }

    public function test_an_animal_type_with_animals_cannot_be_deleted(): void
    {
        $dogs = $this->type('Hund');
        Animal::create(['animal_type_id' => $dogs->id, 'name' => 'Bello', 'gender' => 'male']);

        $this->as($this->admin)->deleteJson("/internal/animal-types/{$dogs->id}")->assertUnprocessable();
        $this->assertNotNull($dogs->fresh());

        $cats = $this->type('Katze');
        $this->as($this->admin)->deleteJson("/internal/animal-types/{$cats->id}")->assertOk();
    }

    private function type(string $title): AnimalType
    {
        $this->as($this->admin)->postJson('/internal/animal-types', ['title' => $title])->assertCreated();

        return AnimalType::where('title', $title)->firstOrFail();
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function field(string $groupId, string $key, string $type, array $attributes = []): FieldDefinition
    {
        $this->as($this->admin)->postJson("/internal/field-groups/{$groupId}/fields", $attributes + [
            'key' => $key, 'type' => $type, 'label' => ucfirst($key), 'collect_at' => 'application',
        ])->assertCreated();

        return FieldDefinition::where('field_group_id', $groupId)->where('key', $key)->firstOrFail();
    }

    private function as(User $user): self
    {
        return $this->actingAs($user)->withHeader('referer', 'http://localhost');
    }
}
