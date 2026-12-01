import { describe, expect, it } from 'vitest';
import { RoomMap, RoomMapEntry } from '@/accommodations/domain/model/room-map.js';
import { RoomStatus } from '@/accommodations/domain/model/room-status.js';

const room = (id, number, status) => new RoomMapEntry({ id, number, roomTypeName: 'Doble', status, statusSince: null, allowedNextStatuses: [] });

const map = new RoomMap({
    hotelId: 1,
    hotelName: 'Hotel Demo',
    generatedAt: null,
    rooms: [
        room(1, '102', RoomStatus.CLEANING),
        room(2, '101', RoomStatus.AVAILABLE),
        room(3, '103', RoomStatus.CLEANING),
    ],
});

describe('RoomMap.roomsWithStatus', () => {
    it('returns only the rooms in the chosen status, in room-number order', () => {
        expect(map.roomsWithStatus(RoomStatus.CLEANING).map((r) => r.label)).toEqual(['102', '103']);
    });

    it('returns every room when no status is chosen', () => {
        expect(map.roomsWithStatus(null).map((r) => r.label)).toEqual(['101', '102', '103']);
    });

    it('returns no rooms for a status nobody is in, and keeps the summary unchanged', () => {
        expect(map.roomsWithStatus(RoomStatus.MAINTENANCE)).toEqual([]);
        expect(map.summary[RoomStatus.CLEANING]).toBe(2);
    });
});
