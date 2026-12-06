<?php

namespace Taily\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Taily\Models\InstanceSetting;
use Taily\Support\RichText\RichTextProfile;
use Taily\Support\RichText\RichTextRenderer;
use Taily\Support\RichText\RichTextSanitizer;

/**
 * The letterhead of every generated contract PDF: an optional logo, the
 * organization name and one to three footer columns. Stored in
 * `instance_settings` under the key `letterhead`; the logo file lives on the
 * `letterhead-logo` disk and the setting keeps its path. Empty by default.
 */
class Letterhead
{
    public const KEY = 'letterhead';

    public const DISK = 'letterhead-logo';

    public const MAX_COLUMNS = 3;

    public const NAME_MAX_LENGTH = 100;

    public const SUBTITLE_MAX_LENGTH = 100;

    /**
     * Columns are positional: the footer always has three slots (left,
     * centre, right) and an unused one is null; trailing empty slots are not
     * stored.
     *
     * @return array{name: string, subtitle: string, logo: string|null, columns: list<array<string, mixed>|null>}
     */
    public function get(): array
    {
        $stored = InstanceSetting::where('key', self::KEY)->first()?->value;
        $stored = is_array($stored) ? $stored : [];

        $columns = [];

        foreach (array_slice(array_values(is_array($stored['columns'] ?? null) ? $stored['columns'] : []), 0, self::MAX_COLUMNS) as $column) {
            $columns[] = is_array($column) ? $column : null;
        }

        $logo = $stored['logo'] ?? null;

        return [
            'name' => is_string($stored['name'] ?? null) ? $stored['name'] : '',
            'subtitle' => is_string($stored['subtitle'] ?? null) ? $stored['subtitle'] : '',
            'logo' => is_string($logo) && $logo !== '' ? $logo : null,
            'columns' => $columns,
        ];
    }

    /**
     * Saves the letterhead. A new logo replaces the old file, `$removeLogo`
     * deletes it; otherwise the logo stays.
     *
     * @param  array<string, mixed>  $input  `name` and `columns` as validated
     * @return array{name: string, subtitle: string, logo: string|null, columns: list<array<string, mixed>|null>}
     */
    public function save(array $input, ?UploadedFile $logo = null, bool $removeLogo = false): array
    {
        $current = $this->get();
        $path = $current['logo'];

        if ($logo !== null) {
            $path = $logo->store('', self::DISK) ?: null;
        } elseif ($removeLogo) {
            $path = null;
        }

        if ($current['logo'] !== null && $current['logo'] !== $path) {
            Storage::disk(self::DISK)->delete($current['logo']);
        }

        $sanitizer = new RichTextSanitizer;
        $columns = [];

        // An empty column keeps its slot so a column stays where the admin
        // put it; trailing empty slots are dropped.
        // The validator hands back null slots before filled ones ({0, 2, 1}),
        // so the slots are put in key order first.
        $submitted = is_array($input['columns'] ?? null) ? $input['columns'] : [];
        ksort($submitted);

        foreach (array_slice(array_values($submitted), 0, self::MAX_COLUMNS) as $column) {
            $columns[] = $sanitizer->sanitize($column, RichTextProfile::LetterheadColumn);
        }

        while ($columns !== [] && end($columns) === null) {
            array_pop($columns);
        }

        $value = [
            'name' => trim((string) ($input['name'] ?? '')),
            'subtitle' => trim((string) ($input['subtitle'] ?? '')),
            'logo' => $path,
            'columns' => $columns,
        ];

        InstanceSetting::updateOrCreate(['key' => self::KEY], ['value' => $value]);

        return $value;
    }

    /**
     * A signed temporary URL (see docs/coding-patterns/media-urls.md) for the
     * admin UI, or null without a stored logo file.
     */
    public function logoUrl(): ?string
    {
        $logo = $this->get()['logo'];

        if ($logo === null || ! Storage::disk(self::DISK)->exists($logo)) {
            return null;
        }

        return URL::temporarySignedRoute('letterhead.logo', now()->addHour(), ['file' => $logo]);
    }

    /**
     * What the contract layout renders: the logo as a base64 data URI (avoids
     * dompdf's chroot restrictions on file paths), the name and each column
     * as HTML.
     *
     * @return array{logoSrc: string|null, name: string, subtitle: string, columns: list<string>}
     */
    public function forLayout(): array
    {
        $stored = $this->get();
        $disk = Storage::disk(self::DISK);
        $logoSrc = null;

        if ($stored['logo'] !== null && $disk->exists($stored['logo'])) {
            $bytes = $disk->get($stored['logo']);

            if ($bytes !== null && $bytes !== '') {
                $mime = $disk->mimeType($stored['logo']) ?: 'image/png';
                $logoSrc = "data:{$mime};base64,".base64_encode($bytes);
            }
        }

        $renderer = new RichTextRenderer;
        $columns = [];

        foreach ($stored['columns'] as $column) {
            $columns[] = $column === null ? '' : $renderer->toHtml($column, RichTextProfile::LetterheadColumn);
        }

        // Three slots (left, centre, right) as soon as one is filled.
        $columns = array_filter($columns) === [] ? [] : array_pad($columns, self::MAX_COLUMNS, '');

        return [
            'logoSrc' => $logoSrc,
            'name' => $stored['name'],
            'subtitle' => $stored['subtitle'],
            'columns' => $columns,
        ];
    }
}
