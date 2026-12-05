<?php

namespace Taily\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * Configuration of the Taily instance as key/value pairs with a JSON value,
 * one row per setting (e.g. the legal documents, the export mapping).
 */
class InstanceSetting extends Model
{
    use HasUuids;

    protected $fillable = ['key', 'value'];

    protected function casts(): array
    {
        return ['value' => 'array'];
    }
}
