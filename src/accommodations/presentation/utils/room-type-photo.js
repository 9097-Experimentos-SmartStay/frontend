import simple from '@/assets/rooms/room-simple.webp';
import doble from '@/assets/rooms/room-doble.webp';
import matrimonial from '@/assets/rooms/room-matrimonial.webp';
import suite from '@/assets/rooms/room-suite.webp';
import bungalow from '@/assets/rooms/room-bungalow.webp';

/**
 * Reference photo per room type. Rooms have no photo of their own yet, so the guest sees what that kind of room
 * looks like, marked as a reference photo in the UI. Photos from Unsplash (free licence): 1690266503084, 1566665797739,
 * 1505693416388, 1611892440504 and 1582719478250, resized to 960 × 640 WebP.
 */
const PHOTOS = Object.freeze({ simple, doble, matrimonial, suite, bungalow });

/** "Habitación Doble" → "habitacion doble": lower case, no accents, trimmed. */
function normalize(text) {
    return String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/**
 * @param {string|null|undefined} roomTypeName - e.g. "Matrimonial" or "Bungalow familiar".
 * @returns {string|null} URL of the reference photo, or null when the type is unknown.
 */
export function roomTypePhoto(roomTypeName) {
    const words = normalize(roomTypeName).split(/\s+/);
    const key = Object.keys(PHOTOS).find((type) => words.includes(type));
    return key ? PHOTOS[key] : null;
}
