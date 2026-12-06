<?php

namespace Taily\Tests\Unit;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Taily\Support\Letterhead;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextProfile;
use Taily\Support\RichText\RichTextRule;
use Taily\Tests\TestCase;

class LetterheadTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, mixed>
     */
    private function column(string ...$lines): array
    {
        return RichText::doc(...array_map(fn (string $line) => RichText::paragraph($line), $lines));
    }

    public function test_it_is_empty_by_default(): void
    {
        $letterhead = new Letterhead;

        $this->assertSame(['name' => '', 'subtitle' => '', 'logo' => null, 'columns' => []], $letterhead->get());
        $this->assertSame(['logoSrc' => null, 'name' => '', 'subtitle' => '', 'columns' => []], $letterhead->forLayout());
    }

    public function test_it_saves_a_name_and_columns_and_renders_them_as_html(): void
    {
        $letterhead = new Letterhead;

        $letterhead->save(['name' => '  Tierschutz  ', 'columns' => [$this->column('Eins', 'Zwei'), $this->column('Drei')]]);

        $layout = $letterhead->forLayout();

        $this->assertSame('Tierschutz', $layout['name']);
        $this->assertSame('<p>Eins<br>Zwei</p>', $layout['columns'][0]);
        $this->assertSame('<p>Drei</p>', $layout['columns'][1]);
    }

    public function test_empty_columns_keep_their_slot_and_at_most_three_are_kept(): void
    {
        $letterhead = new Letterhead;

        $letterhead->save(['name' => '', 'columns' => [$this->column('a'), null, $this->column('b'), $this->column('c'), $this->column('d')]]);

        $columns = $letterhead->get()['columns'];
        $this->assertCount(3, $columns);
        $this->assertNull($columns[1]);
    }

    public function test_the_layout_gets_three_slots_and_the_subtitle(): void
    {
        $letterhead = new Letterhead;

        $letterhead->save(['name' => 'N', 'subtitle' => ' Slogan ', 'columns' => [null, null, $this->column('rechts')]]);

        $layout = $letterhead->forLayout();
        $this->assertSame('Slogan', $layout['subtitle']);
        $this->assertSame(['', '', '<p>rechts</p>'], $layout['columns']);
    }

    public function test_a_logo_is_replaced_and_removed_with_its_file(): void
    {
        Storage::fake(Letterhead::DISK);
        $letterhead = new Letterhead;

        $letterhead->save(['name' => ''], UploadedFile::fake()->image('a.png'));
        $first = $letterhead->get()['logo'];
        Storage::disk(Letterhead::DISK)->assertExists($first);
        $this->assertStringStartsWith('data:image/png;base64,', $letterhead->forLayout()['logoSrc']);

        $html = view('contracts.layout', ['letterhead' => $letterhead->forLayout()])->render();
        $this->assertStringContainsString('class="brand-logo" src="data:image/png;base64,', $html);

        $letterhead->save(['name' => ''], UploadedFile::fake()->image('b.png'));
        $second = $letterhead->get()['logo'];
        Storage::disk(Letterhead::DISK)->assertMissing($first);
        Storage::disk(Letterhead::DISK)->assertExists($second);

        // Saving without a logo keeps it.
        $letterhead->save(['name' => 'x']);
        $this->assertSame($second, $letterhead->get()['logo']);

        $letterhead->save(['name' => 'x'], null, removeLogo: true);
        $this->assertNull($letterhead->get()['logo']);
        Storage::disk(Letterhead::DISK)->assertMissing($second);
    }

    public function test_the_rule_rejects_more_than_six_lines(): void
    {
        $rule = new RichTextRule(RichTextProfile::LetterheadColumn);
        $check = fn (array $doc) => Validator::make(['c' => $doc], ['c' => [$rule]])->passes();

        $this->assertTrue($check($this->column('1', '2', '3', '4', '5', '6')));
        $this->assertFalse($check($this->column('1', '2', '3', '4', '5', '6', '7')));
    }

    public function test_the_old_apps_footer_fits_six_lines_per_column(): void
    {
        $columns = [
            $this->column('Vereinssitz', 'Tierschutzverein Beispiel e. V.', 'Musterweg 12', '12345 Musterstadt', 'Vereinsregister Nr. 1234', 'Amtsgericht Musterstadt'),
            $this->column('Kontakt', 'Telefon +49 30 1234567', 'Mobil +49 170 1234567', 'kontakt@taily.example', 'www.taily.example', 'Mo–Fr 9–17 Uhr'),
            $this->column('Bankverbindung', 'Musterbank', 'IBAN DE00 0000 0000 0000 0000 00', 'BIC MUSTDE00XXX', 'Spenden sind steuerlich', 'absetzbar'),
        ];
        $rule = new RichTextRule(RichTextProfile::LetterheadColumn);

        foreach ($columns as $column) {
            $this->assertTrue(Validator::make(['c' => $column], ['c' => [$rule]])->passes());
        }

        $letterhead = new Letterhead;
        $letterhead->save(['name' => 'Beispiel', 'columns' => $columns]);

        $this->assertCount(3, $letterhead->forLayout()['columns']);
    }
}
