<?php

namespace Taily\Support\RichText;

use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

/**
 * Stores a rich text field as a JSON string in a text column and reads it as
 * a RichTextValue (the Tiptap document with its renderings), or null when empty. Everything written is
 * sanitized for the field; empty stays `''`. A plain string that is not a
 * document becomes paragraphs, so callers can still assign text.
 *
 * Use as `RichTextCast::for(RichTextField::AdoptionFieldGroupIntro)`.
 *
 * @implements CastsAttributes<RichTextValue|null, mixed>
 */
class RichTextCast implements CastsAttributes
{
    private RichTextField $field;

    public function __construct(string $field)
    {
        $this->field = RichTextField::from($field);
    }

    public static function for(RichTextField $field): string
    {
        return self::class.':'.$field->value;
    }

    public function get(Model $model, string $key, mixed $value, array $attributes): ?RichTextValue
    {
        $document = RichText::parse($value);

        return $document === null ? null : new RichTextValue($document, $this->field);
    }

    public function set(Model $model, string $key, mixed $value, array $attributes): string
    {
        if ($value instanceof RichTextValue) {
            $value = $value->toArray();
        }

        if (is_string($value) && trim($value) !== '' && RichText::parse($value) === null) {
            $value = RichText::fromPlainText($value);
        }

        return RichText::encode((new RichTextSanitizer)->sanitize($value, $this->field));
    }
}
