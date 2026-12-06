<?php

namespace Database\Seeders;

use Database\Seeders\Support\SeedMail;
use Database\Seeders\Support\SeedProfile;
use Database\Seeders\Support\SeedRichText;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Taily\Enums\UserRole;
use Taily\Models\User;
use Taily\Support\Letterhead;
use Taily\Support\RichText\RichText;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     *
     * How much of what gets seeded comes from the active profile — see
     * config/seeder.php and `php artisan app:seed --list`.
     *
     * Order matters: animal types come first because people are assigned roles
     * per animal type, and adoptions need both before they can pick a
     * qualified mediator and inspector.
     */
    public function run(): void
    {
        $profile = app()->bound(SeedProfile::class)
            ? app(SeedProfile::class)
            : SeedProfile::resolve();

        // One instance for the whole run, so derived addresses stay unique
        // across people and organizations.
        app()->singleton(SeedMail::class, fn () => new SeedMail(config('seeder.mail_domain', SeedMail::DOMAIN)));

        $this->command?->info("Seeding profile [{$profile->name}] — {$profile->label()}");

        $password = Hash::make(config('seeder.password', 'Test!234'));

        // The two login accounts keep fixed addresses so the documented
        // development credentials survive a reseed.
        User::factory()->create([
            'name' => 'Jane Doe',
            'email' => 'admin@local.local',
            'password' => $password,
            'role' => UserRole::ADMIN,
        ]);

        User::factory()->create([
            'name' => 'John Smith',
            'email' => 'user@local.local',
            'password' => $password,
            'role' => UserRole::USER,
        ]);

        $imageShare = $profile->counts('media');

        // Seeders are invoked through the container, so the parameters have
        // to be named rather than positional.
        $this->call(AnimalTypeSeeder::class);

        $this->call(OrganizationSeeder::class, false, [
            'count' => $profile->int('organizations'),
        ]);

        $this->call(PersonSeeder::class, false, [
            'count' => $profile->int('people'),
            'mediators' => $profile->has('mediators') ? $profile->int('mediators') : null,
            'imageShare' => $imageShare['people'] ?? 0,
        ]);

        $this->call(AnimalSeeder::class, false, [
            'counts' => $profile->counts('animals'),
            'imageShare' => $imageShare['animals'] ?? 0,
        ]);

        $this->call(AdoptionSeeder::class, false, [
            'count' => $profile->int('adoptions'),
            'stageWeights' => $profile->counts('adoption_stages'),
            'transportCapacity' => $profile->range('adoptions_per_transport', [4, 15]),
        ]);

        $this->call(TransportSeeder::class, false, [
            'count' => $profile->int('empty_transports'),
        ]);

        // After the adoptions: values are filled in according to how far
        // each adoption has come.
        $this->call(CaseFileSeeder::class);
        $this->call(ContractTemplateSeeder::class);

        $this->call(FormTemplateSeeder::class);

        $this->seedLetterhead();
        $this->call(LegalDocumentSeeder::class);
    }

    /**
     * A sample letterhead so generated contracts look finished (no logo).
     */
    private function seedLetterhead(): void
    {
        $column = fn (string ...$lines) => RichText::doc(RichText::paragraph(
            collect($lines)
                ->flatMap(fn (string $line, int $i) => $i === 0
                    ? [RichText::text($line, ['bold'])]
                    : [['type' => 'hardBreak'], RichText::text($line)])
                ->all()
        ));

        app(Letterhead::class)->save([
            'name' => 'Taily Tierschutz e. V.',
            'subtitle' => 'Gemeinsam für Tiere in Not',
            'columns' => [
                $column('Vereinssitz', 'Taily Tierschutz e. V.', 'Musterstraße 1', '12345 Musterstadt'),
                SeedRichText::letterheadColumn(),
                $column('Bankverbindung', 'Musterbank', 'IBAN DE00 0000 0000 0000 0000 00', 'BIC MUSTDE00XXX'),
            ],
        ]);
    }
}
