<?php

namespace Taily\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Taily\Enums\AdoptionStep;
use Taily\Models\Adoption;
use Taily\Models\Animal;
use Taily\Models\AnimalType;
use Taily\Models\FieldDefinition;
use Taily\Models\FieldGroup;
use Taily\Models\Person;
use Taily\Models\User;
use Taily\Support\ApplicantPortal;
use Taily\Tests\TestCase;

class AdoptionPaymentTest extends TestCase
{
    use RefreshDatabase;

    private ?User $user = null;

    private function createAdoption(): Adoption
    {
        $animal = Animal::create([
            'animal_type_id' => AnimalType::create(['title' => 'Hund'])->id,
            'name' => 'Bello',
            'gender' => 'male',
        ]);

        $applicant = Person::create(['first_name' => 'Anna', 'last_name' => 'Übernehmerin', 'email' => 'anna@example.com']);

        return Adoption::create([
            'animal_id' => $animal->id,
            ...Adoption::applicantDataFrom($applicant),
            'applicant_person_id' => $applicant->id,
        ]);
    }

    private function update(Adoption $adoption, array $data)
    {
        $this->user ??= User::factory()->create(['name' => 'Admin User', 'email' => 'admin@example.com']);

        return $this->actingAs($this->user)
            ->withHeader('referer', 'http://localhost')
            ->putJson("/internal/adoptions/{$adoption->id}", $data);
    }

    public function test_a_new_adoption_has_no_payment(): void
    {
        $adoption = $this->createAdoption()->fresh();

        $this->assertFalse($adoption->payment_received);
        $this->assertNull($adoption->payment_amount);
        $this->assertSame('', $adoption->payment_notes);
        $this->assertSame('not_started', $adoption->payment_status);
    }

    public function test_payment_can_be_recorded_and_is_returned(): void
    {
        $adoption = $this->createAdoption();

        $this->update($adoption, ['payment_received' => true, 'payment_amount' => 120.5, 'payment_notes' => 'Überweisung 12.12.'])
            ->assertOk()
            ->assertJsonPath('data.payment_received', true)
            ->assertJsonPath('data.payment_amount', 120.5)
            ->assertJsonPath('data.payment_notes', 'Überweisung 12.12.')
            ->assertJsonPath('data.payment_status', 'finished');
    }

    public function test_a_waived_fee_of_zero_is_allowed_and_the_amount_can_be_cleared(): void
    {
        $adoption = $this->createAdoption();

        $this->update($adoption, ['payment_amount' => 0])
            ->assertOk()
            ->assertJsonPath('data.payment_amount', 0)
            ->assertJsonPath('data.payment_status', 'pending');

        $this->update($adoption, ['payment_amount' => null, 'payment_notes' => null])
            ->assertOk()
            ->assertJsonPath('data.payment_amount', null)
            ->assertJsonPath('data.payment_notes', '')
            ->assertJsonPath('data.payment_status', 'not_started');
    }

    public function test_the_flag_can_be_set_without_an_amount(): void
    {
        $this->update($this->createAdoption(), ['payment_received' => true])
            ->assertOk()
            ->assertJsonPath('data.payment_amount', null)
            ->assertJsonPath('data.payment_status', 'finished');
    }

    public function test_invalid_payment_values_are_rejected(): void
    {
        $adoption = $this->createAdoption();

        $this->update($adoption, ['payment_amount' => -1])->assertJsonValidationErrors('payment_amount');
        $this->update($adoption, ['payment_amount' => 'abc'])->assertJsonValidationErrors('payment_amount');
        $this->update($adoption, ['payment_amount' => 100000000])->assertJsonValidationErrors('payment_amount');
        $this->update($adoption, ['payment_received' => 'maybe'])->assertJsonValidationErrors('payment_received');
    }

    public function test_a_required_field_makes_the_step_pending_unless_waived(): void
    {
        $adoption = $this->createAdoption();
        $type = AnimalType::first();
        $group = FieldGroup::create(['animal_type_id' => $type->id, 'title' => 'Zahlung', 'position' => 0]);
        $field = FieldDefinition::create([
            'animal_type_id' => $type->id,
            'key' => 'fee_proof', 'field_group_id' => $group->id, 'position' => 0, 'type' => 'text',
            'label' => 'Beleg', 'collect_at' => 'application',
        ]);

        $requirement = $adoption->requirements()->create(['field_definition_id' => $field->id, 'required_for' => 'payment']);
        $this->assertSame('pending', $adoption->fresh()->payment_status);
        $this->assertSame('pending', $adoption->fresh()->load('requirements')->payment_status);

        $requirement->update(['waived' => true]);
        $this->assertSame('not_started', $adoption->fresh()->payment_status);
        $this->assertSame('not_started', $adoption->fresh()->load('requirements')->payment_status);

        $adoption->update(['payment_received' => true]);
        $this->assertSame('finished', $adoption->fresh()->payment_status);
    }

    public function test_the_step_sits_before_the_contract(): void
    {
        $this->assertTrue(AdoptionStep::PRE_INSPECTION->isAtOrBefore(AdoptionStep::PAYMENT));
        $this->assertTrue(AdoptionStep::PAYMENT->isAtOrBefore(AdoptionStep::CONTRACT));
        $this->assertFalse(AdoptionStep::CONTRACT->isAtOrBefore(AdoptionStep::PAYMENT));
        $this->assertSame('Zahlung', AdoptionStep::PAYMENT->label());
    }

    public function test_the_portal_only_shows_the_status(): void
    {
        $adoption = $this->createAdoption();
        $adoption->update(['status' => 'in_progress', 'payment_amount' => 90, 'payment_notes' => 'intern']);

        $portal = app(ApplicantPortal::class)->present($adoption->fresh());

        $this->assertContains(['step' => 'payment', 'status' => 'pending'], $portal['steps']);
        $this->assertStringNotContainsString('intern', json_encode($portal));
    }
}
