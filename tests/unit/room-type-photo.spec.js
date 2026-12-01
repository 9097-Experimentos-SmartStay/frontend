import { describe, expect, it } from 'vitest';
import { roomTypePhoto } from '@/accommodations/presentation/utils/room-type-photo.js';

describe('roomTypePhoto', () => {
    it('gives each known room type its own reference photo', () => {
        const photos = ['Simple', 'Doble', 'Matrimonial', 'Suite', 'Bungalow familiar'].map(roomTypePhoto);
        expect(photos.every(Boolean)).toBe(true);
        expect(new Set(photos).size).toBe(5);
    });

    it('matches the type whatever its case, accents or extra words', () => {
        expect(roomTypePhoto('  SUITE presidencial ')).toBe(roomTypePhoto('Suite'));
        expect(roomTypePhoto('bungalow')).toBe(roomTypePhoto('Bungalow familiar'));
        expect(roomTypePhoto('Habitación doble')).toBe(roomTypePhoto('Doble'));
    });

    it('has no photo for an unknown or missing type', () => {
        expect(roomTypePhoto('Cabaña')).toBeNull();
        expect(roomTypePhoto(null)).toBeNull();
    });
});
