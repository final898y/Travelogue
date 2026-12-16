<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  CheckSquare,
  ChevronLeft,
  Settings,
  Ticket,
  Wallet,
} from "../assets/icons";

const route = useRoute();
const router = useRouter();

const page = computed(() => {
  const pages = {
    booking: {
      title: "預訂資訊",
      description: "航班、住宿與預約記錄",
      icon: Ticket,
    },
    expense: {
      title: "旅程記帳",
      description: "旅費、付款與分帳記錄",
      icon: Wallet,
    },
    preparation: {
      title: "準備清單",
      description: "行前用品與待辦事項",
      icon: CheckSquare,
    },
    setting: {
      title: "更多設定",
      description: "行程管理與資料備份",
      icon: Settings,
    },
  } as const;

  const tab = route.meta.publicTab as keyof typeof pages;
  return pages[tab] || pages.booking;
});

const goToPlan = () => router.push(`/public/${route.params.id}/plan`);
</script>

<template>
  <main class="min-h-screen bg-cream-light px-6 py-8 pb-32">
    <header class="mb-8 flex items-center gap-3">
      <button
        class="rounded-full p-2 text-forest-500 hover:bg-forest-50"
        aria-label="返回公開行程"
        @click="goToPlan"
      >
        <ChevronLeft :size="24" />
      </button>
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-forest-300">
          公開瀏覽
        </p>
        <h1 class="text-2xl font-bold text-forest-800">{{ page.title }}</h1>
      </div>
    </header>

    <section
      class="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-soft"
    >
      <div
        class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-50 text-forest-400"
      >
        <component :is="page.icon" :size="30" :stroke-width="2" />
      </div>
      <h2 class="mb-2 text-lg font-bold text-forest-800">
        {{ page.description }}
      </h2>
      <p class="text-sm leading-6 text-gray-500">
        這部分只提供白名單登入使用者查看與操作。公開瀏覽不會載入私人資料。
      </p>
      <div
        class="mt-6 rounded-2xl bg-forest-50 px-4 py-3 text-xs font-medium text-forest-500"
      >
        唯讀頁面 · 無可操作項目
      </div>
    </section>
  </main>
</template>
