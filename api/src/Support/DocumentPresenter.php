<?php

namespace Taily\Support;

use Spatie\MediaLibrary\MediaCollections\Models\Media;

/**
 * API representation of a `documents` media item (private, signed URLs only).
 */
final class DocumentPresenter
{
    public static function format(Media $media): array
    {
        return [
            'id' => $media->uuid,
            'name' => $media->file_name,
            'mime_type' => $media->mime_type,
            'size' => $media->size,
            'created_at' => $media->created_at,
            'url' => $media->getTemporaryUrl(now()->addHour()),
            'download_url' => $media->getTemporaryUrl(now()->addHour(), '', ['download' => true]),
        ];
    }
}
