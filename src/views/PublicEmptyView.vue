<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  Bed,
  Check,
  CheckSquare,
  ChevronLeft,
  Coins,
  CreditCard,
  LockKeyhole,
  Plane,
  Settings,
  Ticket,
  Wallet,
} from "../assets/icons";

const route = useRoute();
const router = useRouter();
const activeChecklistTab = ref<"todo" | "luggage">("todo");

const page = computed(() => {
  const pages = {
    booking: {
      title: "預訂資訊",
      description: "集中管理航班、住宿與預約記錄",
      icon: Ticket,
    },
    expense: {
      title: "旅程記帳",
      description: "記下旅費、分類支出並整理分帳",
      icon: Wallet,
    },
    preparation: {
      title: "準備清單",
      description: "把待辦事項和行李清單收在一起",
      icon: CheckSquare,
    },
    setting: {
      title: "更多功能",
      description: "管理旅程、匯入匯出資料與調整設定",
      icon: Settings,
    },
  } as const;

  const tab = route.meta.publicTab as keyof typeof pages;
  return pages[tab] || pages.booking;
});

const goToPlan = () => router.push(`/public/${route.params.id}/plan`);
const goToLogin = () => router.push("/login");

const sampleTodos = [
  { title: "確認護照與旅行文件", category: "行前準備", done: true },
  { title: "購買旅遊保險", category: "行前準備", done: false },
  { title: "下載離線地圖", category: "交通", done: false },
];
const sampleLuggage = ["護照", "轉接插頭", "常備藥品"];
</script>

<template>
  <main class="min-h-screen bg-cream-light px-6 py-8 pb-32">
    <header class="mb-6 flex items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <button
          class="rounded-full p-2 text-forest-500 hover:bg-forest-50"
          aria-label="返回公開行程"
          @click="goToPlan"
        >
          <ChevronLeft :size="24" />
        </button>
        <div>
          <p
            class="text-xs font-bold uppercase tracking-widest text-forest-300"
          >
            公開功能預覽
          </p>
          <h1 class="text-2xl font-bold text-forest-800">{{ page.title }}</h1>
        </div>
      </div>
      <button
        class="shrink-0 rounded-full bg-forest-500 px-4 py-2 text-xs font-bold text-white shadow-soft"
        @click="goToLogin"
      >
        登入使用
      </button>
    </header>

    <p class="mb-5 ml-1 text-sm text-gray-500">{{ page.description }}</p>

    <section v-if="route.meta.publicTab === 'booking'" class="space-y-4">
      <div class="card-base !p-0 overflow-hidden">
        <div
          class="flex items-center justify-between bg-forest-400 p-4 text-white"
        >
          <span class="font-bold">東京往返航班</span>
          <span class="rounded-full bg-white/20 px-2 py-1 text-[10px]"
            >範例</span
          >
        </div>
        <div class="p-5">
          <div class="flex items-center justify-between text-center">
            <div>
              <p class="text-xs text-gray-400">去程</p>
              <p class="mt-1 text-2xl font-bold text-forest-800">TPE</p>
              <p class="text-sm text-forest-500">08:30</p>
            </div>
            <Plane class="rotate-90 text-forest-300" :size="22" />
            <div>
              <p class="text-xs text-gray-400">抵達</p>
              <p class="mt-1 text-2xl font-bold text-forest-800">NRT</p>
              <p class="text-sm text-forest-500">12:45</p>
            </div>
          </div>
          <div
            class="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-sm text-gray-500"
          >
            <LockKeyhole :size="15" /> 訂位代碼與票券資料登入後才會顯示
          </div>
        </div>
      </div>
      <div class="card-base flex items-center gap-4 !p-4">
        <div
          class="flex h-12 w-12 items-center justify-center rounded-xl bg-lavender/20 text-lavender"
        >
          <Bed :size="24" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="font-bold text-forest-800">東京住宿</p>
          <p class="text-sm text-gray-500">入住與退房日期、地點</p>
        </div>
        <span class="text-[10px] font-bold text-forest-400">範例</span>
      </div>
    </section>

    <section v-else-if="route.meta.publicTab === 'expense'" class="space-y-4">
      <div class="rounded-3xl bg-forest-700 p-6 text-white shadow-soft-lg">
        <div class="flex items-center gap-2 text-white/70">
          <Coins :size="18" /><span class="text-sm">旅程支出總覽 · 範例</span>
        </div>
        <p class="mt-3 text-3xl font-bold">NT$ 18,450</p>
        <p class="mt-1 text-xs text-white/60">依類別整理消費，並追蹤旅伴分帳</p>
      </div>
      <div class="card-base space-y-4 !p-5">
        <h2 class="font-bold text-forest-800">支出分類</h2>
        <div
          v-for="item in [
            { name: '餐飲', amount: 'NT$ 6,200', width: '70%' },
            { name: '交通', amount: 'NT$ 4,800', width: '52%' },
            { name: '住宿', amount: 'NT$ 7,450', width: '82%' },
          ]"
          :key="item.name"
        >
          <div class="mb-2 flex justify-between text-sm">
            <span class="text-gray-600">{{ item.name }}</span
            ><span class="font-bold text-forest-700">{{ item.amount }}</span>
          </div>
          <div class="h-2 rounded-full bg-forest-50">
            <div
              class="h-2 rounded-full bg-forest-300"
              :style="{ width: item.width }"
            ></div>
          </div>
        </div>
      </div>
      <div
        class="flex items-center gap-2 rounded-2xl bg-white/70 p-4 text-sm text-gray-500"
      >
        <CreditCard :size="17" /> 個人付款與分帳明細登入後才會顯示
      </div>
    </section>

    <section
      v-else-if="route.meta.publicTab === 'preparation'"
      class="space-y-4"
    >
      <div class="flex rounded-2xl bg-forest-50 p-1">
        <button
          v-for="tab in [
            { id: 'todo', label: '待辦事項' },
            { id: 'luggage', label: '行李清單' },
          ]"
          :key="tab.id"
          class="flex-1 rounded-xl py-3 text-sm font-bold transition"
          :class="
            activeChecklistTab === tab.id
              ? 'bg-white text-forest-500 shadow-soft-sm'
              : 'text-gray-400'
          "
          @click="activeChecklistTab = tab.id as 'todo' | 'luggage'"
        >
          {{ tab.label }}
        </button>
      </div>
      <div v-if="activeChecklistTab === 'todo'" class="space-y-3">
        <div
          v-for="item in sampleTodos"
          :key="item.title"
          class="card-base flex items-center gap-4 !p-4"
        >
          <span
            class="flex h-6 w-6 items-center justify-center rounded-lg border-2"
            :class="
              item.done
                ? 'border-forest-400 bg-forest-400 text-white'
                : 'border-forest-200 bg-white'
            "
            ><Check v-if="item.done" :size="15"
          /></span>
          <div class="flex-1">
            <p
              class="font-bold text-forest-800"
              :class="item.done && 'line-through opacity-60'"
            >
              {{ item.title }}
            </p>
            <span class="text-[10px] text-forest-400">{{ item.category }}</span>
          </div>
          <span class="text-[10px] font-bold text-forest-300">範例</span>
        </div>
      </div>
      <div v-else class="space-y-3">
        <div
          v-for="item in sampleLuggage"
          :key="item"
          class="card-base flex items-center gap-4 !p-4"
        >
          <span
            class="h-6 w-6 rounded-lg border-2 border-forest-200 bg-white"
          ></span
          ><span class="flex-1 font-bold text-forest-800">{{ item }}</span
          ><span class="text-[10px] font-bold text-forest-300">範例</span>
        </div>
      </div>
    </section>

    <section v-else class="space-y-3">
      <div
        v-for="item in [
          '旅程資料管理',
          '匯入與匯出備份',
          '匯率換算工具',
          '個人偏好設定',
        ]"
        :key="item"
        class="card-base flex items-center justify-between !p-4"
      >
        <div class="flex items-center gap-3">
          <span
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-400"
            ><Settings :size="19" /></span
          ><span class="font-bold text-forest-700">{{ item }}</span>
        </div>
        <span
          class="rounded-full bg-forest-50 px-2 py-1 text-[10px] font-bold text-forest-400"
          >登入使用</span
        >
      </div>
    </section>

    <aside
      class="mt-6 rounded-2xl border border-forest-100 bg-white/70 p-4 text-sm leading-6 text-gray-500"
    >
      <p class="font-bold text-forest-700">這是功能示意</p>
      <p>
        畫面中的內容是範例，並非真實旅程資料。登入白名單帳號後可建立、編輯並查看完整私人資訊。
      </p>
      <button
        class="mt-3 inline-flex items-center gap-2 font-bold text-forest-500"
        @click="goToLogin"
      >
        <LockKeyhole :size="15" /> 登入以使用完整功能
      </button>
    </aside>
  </main>
</template>
