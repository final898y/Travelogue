<script setup lang="ts">
import { onMounted, ref } from "vue";
import { collection, getDocs } from "firebase/firestore";
import { useRouter } from "vue-router";
import { db } from "../services/firebase";
import type { PublicTrip } from "../types/public-trip";
import { Calendar, Clock, MapPin } from "../assets/icons";

const router = useRouter();
const trips = ref<PublicTrip[]>([]);
const loading = ref(true);
const loadError = ref(false);

const duration = (trip: PublicTrip) => {
  const start = new Date(`${trip.startDate}T00:00:00`);
  const end = new Date(`${trip.endDate}T00:00:00`);
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  return Number.isFinite(days) && days > 0 ? days : 1;
};

onMounted(async () => {
  try {
    const snapshot = await getDocs(collection(db, "publicTrips"));
    trips.value = snapshot.docs.map(
      (item) => ({ id: item.id, ...item.data() }) as PublicTrip,
    );
  } catch (error) {
    console.error("Failed to load public trips from Firestore:", error);
    loadError.value = true;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <main class="mx-auto min-h-screen max-w-5xl px-6 pb-32">
    <header
      class="sticky top-0 z-40 mb-4 flex items-center justify-between gap-4 bg-cream-light/90 py-5 backdrop-blur-md"
    >
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-forest-300">
          TRAVELOGUE
        </p>
        <h1 class="text-2xl font-rounded font-bold text-forest-800">
          公開行程
        </h1>
      </div>
      <button
        class="rounded-full bg-forest-500 px-4 py-2 text-sm font-bold text-white"
        @click="router.push('/login')"
      >
        登入編輯
      </button>
    </header>

    <section
      class="mb-8 rounded-3xl bg-forest-800 px-6 py-7 text-white shadow-soft-lg sm:px-8"
    >
      <div class="flex items-start gap-4">
        <div
          class="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-forest-100"
        >
          <MapPin :size="23" />
        </div>
        <div>
          <h2 class="text-xl font-bold">看看大家的旅行規劃</h2>
          <p class="mt-2 max-w-xl text-sm leading-6 text-white/70">
            瀏覽公開行程與收藏，也可以預覽預訂、記帳和行前準備功能。私人資料只會在白名單登入後顯示。
          </p>
        </div>
      </div>
    </section>

    <div class="mb-4 flex items-center justify-between">
      <h2 class="text-lg font-bold text-forest-800">旅程列表</h2>
      <span class="text-xs text-gray-400">公開分享</span>
    </div>
    <p v-if="loading" class="py-12 text-center text-gray-500">載入中…</p>
    <p v-else-if="loadError" class="py-12 text-center text-coral-red">
      公開行程載入失敗，請稍後再試。
    </p>
    <p
      v-else-if="trips.length === 0"
      class="rounded-2xl bg-white p-8 text-center text-gray-500"
    >
      目前沒有公開行程。
    </p>

    <section v-else class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <button
        v-for="trip in trips"
        :key="trip.id"
        class="group overflow-hidden rounded-3xl border-2 border-transparent bg-white text-left shadow-soft transition-all hover:border-forest-100 hover:shadow-soft-lg"
        @click="router.push(`/public/${trip.id}/plan`)"
      >
        <div
          class="relative flex h-36 items-end overflow-hidden rounded-t-2xl bg-gradient-to-br from-forest-300 via-forest-500 to-forest-800 p-5"
        >
          <div
            class="absolute -right-5 -top-8 h-36 w-36 rounded-full border border-white/15"
          ></div>
          <div
            class="absolute -right-1 top-5 h-20 w-20 rounded-full border border-white/15"
          ></div>
          <div
            class="relative flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[10px] font-bold tracking-wider text-white backdrop-blur"
          >
            公開行程
          </div>
        </div>
        <div class="space-y-3 p-5">
          <h3
            class="text-xl font-rounded font-bold leading-tight text-forest-800 transition-colors group-hover:text-forest-600"
          >
            {{ trip.title }}
          </h3>
          <div
            class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-gray-500"
          >
            <span class="flex items-center gap-1.5 text-forest-500"
              ><Calendar :size="14" />{{ trip.startDate }} –
              {{ trip.endDate }}</span
            >
            <span class="flex items-center gap-1.5"
              ><Clock :size="14" />{{ duration(trip) }} 天</span
            >
          </div>
          <p class="border-t border-forest-50 pt-3 text-xs text-forest-400">
            行程 ·
            {{ trip.days.reduce((sum, day) => sum + day.activities.length, 0) }}
            個活動 · 收藏 {{ trip.collections.length }} 項
          </p>
        </div>
      </button>
    </section>
  </main>
</template>
