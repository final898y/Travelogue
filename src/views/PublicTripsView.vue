<script setup lang="ts">
import { onMounted, ref } from "vue";
import { collection, getDocs } from "firebase/firestore";
import { useRouter } from "vue-router";
import { db } from "../services/firebase";
import type { PublicTrip } from "../types/public-trip";

const router = useRouter();
const trips = ref<PublicTrip[]>([]);
const loading = ref(true);
const loadError = ref(false);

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
  <main class="mx-auto min-h-screen max-w-4xl px-6 py-10 pb-28">
    <header class="mb-8 flex items-center justify-between gap-4">
      <button
        class="text-xl font-bold text-forest-800"
        @click="router.push('/public')"
      >
        Travelogue
        <span class="text-sm font-medium text-forest-400">公開行程</span>
      </button>
      <button
        class="rounded-full bg-forest-500 px-4 py-2 text-sm font-bold text-white"
        @click="router.push('/login')"
      >
        登入編輯
      </button>
    </header>

    <h1 class="mb-6 text-3xl font-bold text-forest-900">公開行程</h1>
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

    <section v-else class="grid gap-4 sm:grid-cols-2">
      <button
        v-for="trip in trips"
        :key="trip.id"
        class="rounded-3xl bg-white p-6 text-left shadow-soft"
        @click="router.push(`/public/${trip.id}/plan`)"
      >
        <h2 class="text-xl font-bold text-forest-800">{{ trip.title }}</h2>
        <p class="mt-2 text-sm text-gray-500">
          {{ trip.startDate }} – {{ trip.endDate }}
        </p>
      </button>
    </section>
  </main>
</template>
