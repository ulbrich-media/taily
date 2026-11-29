<?php

namespace Taily\Enums;

/**
 * The icon an admin can pick for an Animal Type. It stands for the icon
 * itself, not for a species; the title says what the type is. The frontend
 * maps each name to an icon; no icon (null) falls back to a paw.
 */
enum AnimalTypeIcon: string
{
    case DOG = 'dog';
    case CAT = 'cat';
    case RABBIT = 'rabbit';
    case BIRD = 'bird';
    case TURTLE = 'turtle';
    case RAT = 'rat';
    case FISH = 'fish';
    case SNAIL = 'snail';
    case PAW = 'paw';
}
