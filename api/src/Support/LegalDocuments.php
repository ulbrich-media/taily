<?php

namespace Taily\Support;

use Illuminate\Support\Facades\DB;
use Taily\Models\InstanceSetting;
use Taily\Support\RichText\RichText;
use Taily\Support\RichText\RichTextField;
use Taily\Support\RichText\RichTextSanitizer;

/**
 * The legal documents of the instance (data protection statement and
 * imprint). Each is either written in Taily (`content`) or lives on an
 * external page (`link`). Both modes keep their data, so switching the mode
 * does not lose text. Stored in `instance_settings`.
 */
class LegalDocuments
{
    public const PRIVACY = 'privacy';

    public const IMPRINT = 'imprint';

    public const DOCUMENTS = [self::PRIVACY, self::IMPRINT];

    public const MODE_LINK = 'link';

    public const MODE_CONTENT = 'content';

    public const MODES = [self::MODE_LINK, self::MODE_CONTENT];

    /**
     * @return array{mode: string, url: string|null, content: array<string, mixed>|null}
     */
    public function get(string $document): array
    {
        $stored = InstanceSetting::where('key', $this->key($document))->first()?->value;

        if (! is_array($stored)) {
            return ['mode' => self::MODE_CONTENT, 'url' => null, 'content' => null];
        }

        return [
            'mode' => in_array($stored['mode'] ?? null, self::MODES, true) ? $stored['mode'] : self::MODE_CONTENT,
            'url' => is_string($stored['url'] ?? null) && $stored['url'] !== '' ? $stored['url'] : null,
            'content' => RichText::parse($stored['content'] ?? null),
        ];
    }

    /**
     * @param  array<string, mixed>  $input  `mode`, `url` and `content` as validated
     * @return array{mode: string, url: string|null, content: array<string, mixed>|null}
     */
    public function save(string $document, array $input): array
    {
        $url = trim((string) ($input['url'] ?? ''));

        $value = [
            'mode' => (string) $input['mode'],
            'url' => $url === '' ? null : $url,
            'content' => (new RichTextSanitizer)->sanitize($input['content'] ?? null, RichTextField::LegalDocument),
        ];

        InstanceSetting::updateOrCreate(['key' => $this->key($document)], ['value' => $value]);

        return $value;
    }

    /**
     * Saves all documents or none: the form submits them as one unit.
     *
     * @param  array<string, array<string, mixed>>  $inputs  validated input per document
     */
    public function saveAll(array $inputs): void
    {
        DB::transaction(function () use ($inputs): void {
            foreach (self::DOCUMENTS as $document) {
                $this->save($document, $inputs[$document]);
            }
        });
    }

    /**
     * What the public page needs: only the active mode's data.
     *
     * @return array{mode: string, url: string|null, content: array<string, mixed>|null}
     */
    public function public(string $document): array
    {
        $stored = $this->get($document);

        if ($stored['mode'] === self::MODE_LINK) {
            return ['mode' => self::MODE_LINK, 'url' => $stored['url'], 'content' => null];
        }

        return ['mode' => self::MODE_CONTENT, 'url' => null, 'content' => $stored['content']];
    }

    private function key(string $document): string
    {
        return 'legal.'.$document;
    }
}
