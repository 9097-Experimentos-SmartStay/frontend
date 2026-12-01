<template>
  <div class="p-4 md:p-6 w-full max-w-7xl mx-auto">
    <pv-toast position="bottom-right" />


    <!-- Stretched on mobile so the title lines up with the filters and the cards -->
    <div class="flex flex-column md:flex-row justify-content-between align-items-stretch md:align-items-end mb-5 gap-3">
      <div>
        <h1 class="text-3xl font-bold text-900 m-0">{{ $t('guestRooms.title') }}</h1>
        <p class="text-600 mt-2 mb-0">{{ $t('guestRooms.subtitle') }}</p>
      </div>

      <!-- Labels above the fields and "All" as the visible starting value (heuristic findings 2 and 5) -->
      <div class="w-full md:w-auto flex flex-column sm:flex-row gap-3">
        <div class="flex flex-column gap-2 w-full sm:w-15rem">
          <label for="roomHotel" class="font-medium text-900">{{ $t('guestRooms.filterByHotel') }}</label>
          <pv-select
              v-model="selectedHotel"
              input-id="roomHotel"
              :options="hotelStore.hotels"
              optionLabel="name"
              optionValue="id"
              :placeholder="$t('guestRooms.allHotels')"
              showClear
              class="w-full"
          />
        </div>
        <div class="flex flex-column gap-2 w-full sm:w-15rem">
          <label for="roomType" class="font-medium text-900">{{ $t('guestRooms.filterByTypeLabel') }}</label>
          <pv-select
              v-model="selectedRoomType"
              input-id="roomType"
              :options="roomStore.roomTypes"
              optionLabel="name"
              optionValue="id"
              :placeholder="$t('guestRooms.allTypes')"
              showClear
              class="w-full"
          />
        </div>
      </div>
    </div>

    <div v-if="roomStore.loading" class="flex flex-column align-items-center justify-content-center h-20rem">
      <pv-progress-spinner />
      <p class="mt-3 text-gray-500">{{ $t('guestRooms.loadingRooms') }}</p>
    </div>

    <div v-else-if="roomStore.error" class="surface-card p-6 border-round-xl text-center shadow-1 border-red-100 border-1">
      <div class="bg-red-50 border-circle w-4rem h-4rem flex align-items-center justify-content-center mx-auto mb-3">
        <i class="pi pi-exclamation-triangle text-2xl text-red-500"></i>
      </div>
      <h3 class="text-900 font-medium m-0 mb-2">{{ $t('guestRooms.errorTitle') }}</h3>
      <p class="text-600 mb-4">{{ $t('guestRooms.errorMessage') }}</p>
      <pv-button
          :label="$t('common.retry')"
          icon="pi pi-refresh"
          class="p-button-outlined p-button-danger"
          @click="fetchData"
      />
    </div>

    <div v-else-if="filteredRooms.length === 0" class="surface-card p-6 border-round-xl text-center shadow-1">
      <i class="pi pi-home text-5xl text-gray-300 mb-3"></i>
      <h3>{{ $t('guestRooms.noRoomsWithFilter') }}</h3>
      <pv-button
          :label="$t('guestRooms.viewAll')"
          class="p-button-outlined mt-3"
          @click="clearFilters"
      />
    </div>

    <div v-else class="grid">
      <div v-for="room in filteredRooms" :key="room.id" class="col-12 md:col-6 lg:col-4">
        <div class="surface-card shadow-2 border-round-xl h-full flex flex-column overflow-hidden hover:shadow-4 transition-duration-300 cursor-pointer group" @click="viewRoomDetails(room.id)">

          <!-- Rooms have no photos of their own: a reference photo of the room type, else the hotel's (heuristic finding 7) -->
          <div class="relative h-15rem w-full bg-gray-100 flex align-items-center justify-content-center overflow-hidden">
            <img
                v-if="photoOf(room)"
                :src="photoOf(room)"
                :alt="$t('guestRooms.roomNumber', { number: room.label })"
                width="960"
                height="640"
                loading="lazy"
                class="w-full h-full room-photo"
            />
            <i v-else class="pi pi-image text-5xl text-gray-300"></i>
            <span v-if="roomTypePhoto(room.roomTypeName)" class="reference-badge">{{ $t('guestRooms.referencePhoto') }}</span>
            <div class="absolute top-0 left-0 m-3">
              <pv-tag :value="room.roomTypeName || $t('guestRooms.standard')" severity="info" rounded></pv-tag>
            </div>
          </div>

          <div class="p-4 flex-1 flex flex-column justify-content-between">
            <div>
              <div class="flex justify-content-between align-items-start mb-2">
                <h2 class="text-xl font-bold text-900 m-0 group-hover:text-primary transition-colors transition-duration-200">
                  {{ $t('guestRooms.roomNumber', { number: room.label }) }}
                </h2>
              </div>

              <!-- Which hotel the room belongs to (heuristic finding 2) -->
              <div v-if="hotelOf(room)" class="text-600 flex align-items-center gap-2 mb-3 text-sm">
                <i class="pi pi-building" aria-hidden="true"></i>
                <span>{{ hotelOf(room).name }}<template v-if="hotelOf(room).city"> · {{ hotelOf(room).city }}</template></span>
              </div>

              <p class="text-600 line-height-3 text-sm mb-4 h-3rem overflow-hidden text-overflow-ellipsis">
                {{ room.description || $t('guestRooms.noDescription') }}
              </p>

              <div class="flex gap-2 flex-wrap mb-4">
                <span v-for="amenity in (room.amenities || []).slice(0, 3)" :key="amenity" class="surface-100 text-600 border-round px-2 py-1 text-xs font-medium uppercase">
                  {{ amenity }}
                </span>
                <span v-if="room.amenities?.length > 3" class="text-xs text-500 flex align-items-center">
                  +{{ room.amenities.length - 3 }}
                </span>
              </div>
            </div>

            <div class="border-top-1 border-200 pt-3 flex justify-content-between align-items-center mt-auto">
              <div>
                <span class="text-xs text-500 block">{{ $t('hotels.pricePerNight') }}</span>
                <span class="text-xl font-bold text-900">{{ formatMoney(room.price, locale) }}</span>
              </div>
              <pv-button
                  :label="$t('guestRooms.viewDetails')"
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  class="p-button-text p-button-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useRoomStore } from '../../application/room.store.js';
import { useHotelStore } from '../../application/hotel.store.js';
import { formatMoney } from '@/shared/presentation/utils/formatters.js';
import { roomTypePhoto } from '../utils/room-type-photo.js';

const router = useRouter();
const route = useRoute();
const roomStore = useRoomStore();
const hotelStore = useHotelStore();
const { locale } = useI18n();
const selectedRoomType = ref(null);
// `?hotelId=` comes from a hotel card on the hotels page.
const selectedHotel = ref(route.query.hotelId ? Number(route.query.hotelId) : null);

const fetchData = async () => {
  await Promise.all([
    roomStore.fetchAllRooms(),
    roomStore.fetchAllRoomTypes(),
    hotelStore.fetchAllHotels()
  ]);
};

/** The hotel of a room, or null while the hotels load. */
const hotelOf = (room) => hotelStore.hotels.find((hotel) => hotel.id === room.hotelId) ?? null;

/** Reference photo of the room type, else the hotel's photo, else none (an icon is shown). */
const photoOf = (room) => roomTypePhoto(room.roomTypeName) ?? hotelOf(room)?.photoUrl ?? null;

function clearFilters() {
  selectedRoomType.value = null;
  selectedHotel.value = null;
}

onMounted(fetchData);

const filteredRooms = computed(() => roomStore.rooms
    .filter((room) => !selectedHotel.value || room.hotelId === selectedHotel.value)
    .filter((room) => !selectedRoomType.value || String(room.roomTypeId) === String(selectedRoomType.value)));

const viewRoomDetails = (roomId) => {
  router.push({ name: 'guest-room-detail', params: { roomId } });
};
</script>

<style scoped>
.room-photo { object-fit: cover; }
/* Says the photo shows the room type, not this exact room. */
.reference-badge {
  position: absolute;
  right: 0.75rem;
  bottom: 0.75rem;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.75);
  color: #fff;
  font-size: 0.75rem;
}
.transition-duration-300 { transition-duration: 300ms; }
.hover\:shadow-4:hover { box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
</style>