<?php

namespace Taily\Enums;

/**
 * The abstract icon an admin can pick for an Animal Type. The frontend maps
 * each name to an icon; no icon (null) falls back to a paw.
 */
enum AnimalTypeIcon: string
{
    case DOG = 'dog';
    case CAT = 'cat';
    case SMALL = 'small';
    case BIRD = 'bird';
    case REPTILE = 'reptile';
    case HORSE = 'horse';
    case FISH = 'fish';
    case OTHER = 'other';
}
