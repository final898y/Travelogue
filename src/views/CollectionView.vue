<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { useCollectionStore } from "../stores/collectionStore";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { useUIStore } from "../stores/uiStore";
import BaseBottomSheet from "../components/ui/BaseBottomSheet.vue";
import CollectionForm from "../components/trip/CollectionForm.vue";
import BaseImageLightbox from "../components/ui/BaseImageLightbox.vue";
import {
  ChevronLeft,
  AtSign,
  Instagram,
  Globe,
  Youtube,
  MoreHorizontal,
  Plus,
  MapPin,
  Bookmark,
  ExternalLink,
  ImageIcon,
} from "../assets/icons";
import type { Collection, Image } from "../types/trip";
import type { PublicCollection } from "../types/public-trip";

const route = useRoute();
const router = useRouter();
const collectionStore = useCollectionStore();
const uiStore = useUIStore();
const { collections } = storeToRefs(collectionStore);
const tripId = route.params.id as string;
const isPublicView = computed(() => route.meta?.publicView === true);
const publicCollections = ref<PublicCollection[]>([]);
const publicLoading = ref(false);
const publicLoadError = ref(false);
const visibleCollections = computed(() =>
  isPublicView.value ? publicCollections.value : collections.value,
);
const allTags = computed(() =>
  Array.from(
    new Set(
      visibleCollections.value.flatMap((item) =>
        (item.tags || []).filter(
          (tag) => typeof tag === "string" && tag.trim(),
        ),
      ),
    ),
  ).sort(),
);

const categories = [
  "全部",
  "美食",
  "景點",
  "住宿",
  "交通",
  "購物",
  "攻略/工具",
  "行程參考",
  "其他",
];

const activeFilter = ref("全部");
const activeTag = ref<string | null>(null);
const isSheetOpen = ref(false);
const isFormDirty = ref(false);
const currentCollection = ref<Partial<Collection> | null>(null);
const isSaving = ref(false);
const selectedPublicCollection = ref<PublicCollection | null>(null);
const isPublicDetailOpen = ref(false);

// Lightbox state
const isLightboxOpen = ref(false);
const lightboxImages = ref<Image[]>([]);

let unsubscribe: (() => void) | null = null;

onMounted(() => {
  if (tripId) {
    if (isPublicView.value) {
      publicLoading.value = true;
      getDoc(doc(db, "publicTrips", tripId))
        .then((snapshot) => {
          if (snapshot.exists()) {
            publicCollections.value =
              (snapshot.data().collections as PublicCollection[]) || [];
          }
        })
        .catch((error) => {
          console.error("Failed to load public collections:", error);
          publicLoadError.value = true;
        })
        .finally(() => {
          publicLoading.value = false;
        });
    } else {
      unsubscribe = collectionStore.subscribeToCollections(tripId);
    }
  }
});

onUnmounted(() => {
  if (unsubscribe) unsubscribe();
});

const filteredCollections = computed(() => {
  let result: Array<Collection | PublicCollection> = visibleCollections.value;

  // 分類篩選
  if (activeFilter.value !== "全部") {
    result = result.filter((item) => item.category === activeFilter.value);
  }

  // 標籤篩選
  if (activeTag.value) {
    result = result.filter((item) => item.tags?.includes(activeTag.value!));
  }

  return result;
});

const toggleTag = (tag: string) => {
  if (activeTag.value === tag) {
    activeTag.value = null;
  } else {
    activeTag.value = tag;
  }
};

const goBack = () => {
  router.push(isPublicView.value ? `/public/${tripId}/plan` : "/");
};

const openEditSheet = (item?: Collection) => {
  if (isPublicView.value) return;
  isFormDirty.value = false;
  currentCollection.value = item
    ? { ...item, tags: item.tags || [] }
    : { source: "web", category: "未分類", tags: [] };
  isSheetOpen.value = true;
};

const handleItemClick = (item: Collection | PublicCollection) => {
  if (isPublicView.value) {
    selectedPublicCollection.value = item as PublicCollection;
    isPublicDetailOpen.value = true;
    return;
  }
  openEditSheet(item as Collection);
};

const closePublicDetail = () => {
  isPublicDetailOpen.value = false;
  selectedPublicCollection.value = null;
};

const sourceLabel = (source: PublicCollection["source"]) => {
  const labels: Record<PublicCollection["source"], string> = {
    threads: "Threads",
    instagram: "Instagram",
    web: "網站",
    youtube: "YouTube",
    other: "其他來源",
  };
  return labels[source];
};

const handleCloseSheet = () => {
  isSheetOpen.value = false;
  isFormDirty.value = false;
};

const openLightbox = (e: Event, images: Image[]) => {
  e.stopPropagation();
  lightboxImages.value = images;
  isLightboxOpen.value = true;
};

const handleSaveCollection = async (updatedItem: Collection) => {
  if (!tripId || isSaving.value) return;

  try {
    isSaving.value = true;
    // 使用原始資料是否有 ID 來判斷是「更新」還是「新增」
    // 因為 CollectionForm 會為了圖片路徑預先產生 UUID
    const isUpdating = !!currentCollection.value?.id;

    if (isUpdating) {
      await collectionStore.updateCollection(
        tripId,
        updatedItem.id!,
        updatedItem,
      );
      uiStore.showToast("更新成功", "success");
    } else {
      await collectionStore.addCollection(tripId, updatedItem);
      uiStore.showToast("已加入收藏", "success");
    }
    handleCloseSheet();
  } catch (error) {
    console.error("儲存收集失敗:", error);
    uiStore.showToast("儲存失敗，請稍後再試", "error");
  } finally {
    isSaving.value = false;
  }
};

const handleDeleteCollection = async () => {
  if (!tripId || !currentCollection.value?.id || isSaving.value) return;

  const confirmed = await uiStore.showConfirm({
    title: "移除此收藏？",
    message: "確定要移除這個靈感收集項目嗎？",
    okText: "移除",
    cancelText: "保留",
  });

  if (confirmed) {
    try {
      isSaving.value = true;
      await collectionStore.deleteCollection(
        tripId,
        currentCollection.value.id,
      );
      uiStore.showToast("已移除收藏", "success");
      handleCloseSheet();
    } catch (error) {
      console.error("刪除收集失敗:", error);
      uiStore.showToast("刪除失敗，請稍後再試", "error");
    } finally {
      isSaving.value = false;
    }
  }
};
</script>

<template>
  <div class="min-h-screen pb-32 animate-fade-in bg-cream-light/30">
    <!-- Header -->
    <header class="px-6 pt-8 pb-4">
      <div class="flex items-center gap-2 mb-1">
        <button
          @click="goBack"
          class="p-1 -ml-1 text-forest-300 hover:text-forest-500 transition-colors"
        >
          <ChevronLeft :size="24" :stroke-width="2.5" />
        </button>
        <h1 class="text-2xl font-rounded font-bold text-forest-800">
          資料收集
        </h1>
      </div>
      <p class="text-gray-500 text-sm ml-8">整理 Threads、IG 與網頁靈感</p>

      <!-- Filters -->
      <div class="space-y-3 mt-6">
        <div class="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            v-for="cat in categories"
            :key="cat"
            @click="activeFilter = cat"
            class="px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap"
            :class="
              activeFilter === cat
                ? 'bg-forest-500 text-white shadow-soft'
                : 'bg-white text-forest-400 border border-forest-100'
            "
          >
            {{ cat }}
          </button>
        </div>

        <!-- Tag Filters -->
        <div class="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          <template v-if="allTags.length > 0">
            <!-- Reset Tag Filter -->
            <button
              @click="activeTag = null"
              class="px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border-2"
              :class="
                activeTag === null
                  ? 'bg-forest-400 text-white border-forest-400 shadow-soft-sm'
                  : 'bg-white text-forest-300 border-forest-50'
              "
            >
              # 全部
            </button>
            <button
              v-for="tag in allTags"
              :key="tag"
              @click="toggleTag(tag)"
              class="px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border-2"
              :class="
                activeTag === tag
                  ? 'bg-forest-400 text-white border-forest-400 shadow-soft-sm'
                  : 'bg-white text-forest-300 border-forest-50'
              "
            >
              #{{ tag }}
            </button>
          </template>
          <div
            v-else
            class="px-4 py-1.5 rounded-full bg-forest-50/30 text-[10px] text-forest-200 border border-dashed border-forest-100 whitespace-nowrap"
          >
            # 新增標籤即可在此篩選
          </div>
        </div>
      </div>
    </header>

    <main class="px-6 mt-2">
      <p v-if="publicLoading" class="py-12 text-center text-gray-500">
        正在載入公開收藏…
      </p>
      <p v-else-if="publicLoadError" class="py-12 text-center text-coral-red">
        公開收藏載入失敗，請稍後再試。
      </p>
      <div
        v-else-if="filteredCollections.length === 0"
        class="py-20 text-center bg-white/50 rounded-3xl border-2 border-dashed border-forest-100"
      >
        <div class="text-forest-200 mb-2 flex justify-center">
          <Bookmark :size="40" stroke-width="1.5" />
        </div>
        <p class="text-gray-500 font-medium">
          沒有符合條件的項目<br />調整篩選或新增靈感
        </p>
      </div>

      <div v-if="!publicLoading && !publicLoadError" class="grid gap-4">
        <div
          v-for="item in filteredCollections"
          :key="item.id"
          @click="handleItemClick(item)"
          @keydown.enter="handleItemClick(item)"
          :role="isPublicView ? 'button' : undefined"
          :tabindex="isPublicView ? 0 : undefined"
          class="card-base group transition-all"
          :class="'cursor-pointer hover:shadow-soft-lg active:scale-[0.98]'"
        >
          <div class="flex justify-between items-start mb-2">
            <a
              v-if="item.url"
              :href="item.url"
              target="_blank"
              @click.stop
              class="text-forest-400 hover:text-forest-600 transition-colors"
              title="查看原始連結"
            >
              <AtSign v-if="item.source === 'threads'" :size="20" />
              <Instagram v-if="item.source === 'instagram'" :size="20" />
              <Globe v-if="item.source === 'web'" :size="20" />
              <Youtube v-if="item.source === 'youtube'" :size="20" />
              <MoreHorizontal v-if="item.source === 'other'" :size="20" />
            </a>
            <div v-else class="text-forest-400">
              <AtSign v-if="item.source === 'threads'" :size="20" />
              <Instagram v-if="item.source === 'instagram'" :size="20" />
              <Globe v-if="item.source === 'web'" :size="20" />
              <Youtube v-if="item.source === 'youtube'" :size="20" />
              <MoreHorizontal v-if="item.source === 'other'" :size="20" />
            </div>
            <div class="flex gap-1">
              <a
                v-if="item.websiteUrl"
                :href="item.websiteUrl"
                target="_blank"
                @click.stop
                class="text-forest-200 hover:text-forest-500 transition-colors p-1"
                title="官方網站/訂餐"
              >
                <ExternalLink :size="18" />
              </a>
              <a
                v-if="item.mapUrl"
                :href="item.mapUrl"
                target="_blank"
                @click.stop
                class="text-forest-200 hover:text-forest-500 transition-colors p-1"
                title="開啟地圖"
              >
                <MapPin :size="18" />
              </a>
            </div>
          </div>
          <div class="flex gap-4 items-start">
            <div class="flex-1 min-w-0">
              <h3
                class="font-bold text-forest-800 mb-1 leading-tight group-hover:text-forest-600 transition-colors"
              >
                {{ item.title }}
              </h3>
              <p v-if="isPublicView" class="mb-2 text-xs italic text-gray-400">
                備註僅登入後可查看
              </p>
              <p
                v-else-if="item.note"
                class="text-xs text-gray-500 line-clamp-2 mb-2 italic"
              >
                "{{ item.note }}"
              </p>
            </div>

            <!-- Thumbnail with Stack Effect -->
            <div
              v-if="isPublicView"
              class="flex h-16 w-16 flex-shrink-0 flex-col items-center justify-center rounded-xl border border-forest-50 bg-forest-50/60 text-forest-300"
              aria-label="圖片僅登入後可查看"
            >
              <ImageIcon :size="18" />
              <span class="mt-1 text-[8px]">登入查看</span>
            </div>
            <div
              v-else-if="item.images && item.images.length > 0"
              @click="openLightbox($event, item.images)"
              class="relative w-16 h-16 flex-shrink-0 group/img"
            >
              <!-- Background Stack Layer (if multi images) -->
              <div
                v-if="item.images.length > 1"
                class="absolute inset-0 bg-forest-100 rounded-xl translate-x-1 translate-y-1 rotate-2 transition-transform group-hover/img:rotate-6 group-hover/img:translate-x-1.5"
              ></div>

              <!-- Main Image -->
              <div
                class="relative w-full h-full rounded-xl overflow-hidden shadow-soft-sm border border-forest-50 bg-white z-10 transition-transform group-hover/img:scale-105 active:scale-95"
              >
                <img
                  :src="item.images[0]?.url"
                  class="w-full h-full object-cover"
                />

                <!-- Count Overlay -->
                <div
                  v-if="item.images.length > 1"
                  class="absolute bottom-0 right-0 left-0 bg-black/40 backdrop-blur-[2px] text-white text-[9px] font-bold flex items-center justify-center py-0.5"
                >
                  <ImageIcon :size="10" class="mr-1" />
                  {{ item.images.length }}
                </div>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="px-2 py-0.5 bg-forest-50 text-forest-400 rounded text-[10px] font-bold"
            >
              {{ item.category }}
            </span>
            <!-- Item Tags -->
            <span
              v-for="tag in item.tags"
              :key="tag"
              class="text-[10px] text-forest-300 font-medium"
            >
              #{{ tag }}
            </span>
          </div>
        </div>
      </div>
    </main>

    <!-- FAB -->
    <button
      v-if="!isPublicView"
      @click="openEditSheet()"
      class="fixed bottom-28 right-6 w-14 h-14 bg-forest-400 text-white rounded-2xl shadow-soft-lg hover:bg-forest-500 hover:scale-110 active:scale-95 transition-all flex items-center justify-center cursor-pointer z-50"
    >
      <Plus :size="28" :stroke-width="2.5" />
    </button>

    <!-- Edit Collection Sheet -->
    <BaseBottomSheet
      v-if="!isPublicView"
      :is-open="isSheetOpen"
      :title="currentCollection?.id ? '編輯收集' : '新增收集'"
      :has-unsaved-changes="isFormDirty"
      @close="handleCloseSheet"
    >
      <CollectionForm
        v-if="currentCollection"
        :initial-data="currentCollection"
        @save="handleSaveCollection"
        @delete="handleDeleteCollection"
        @update:dirty="isFormDirty = $event"
      />
    </BaseBottomSheet>

    <BaseBottomSheet
      v-if="isPublicView"
      :is-open="isPublicDetailOpen"
      title="收藏資料"
      @close="closePublicDetail"
    >
      <article v-if="selectedPublicCollection" class="space-y-6 pb-6">
        <div class="flex items-center justify-between">
          <h3 class="flex items-center gap-2 text-sm font-bold text-forest-400">
            <Bookmark :size="18" /> 收藏內容
          </h3>
          <span
            class="rounded-xl border-2 border-forest-100 bg-white px-3 py-1.5 text-xs font-bold text-forest-400"
            >唯讀預覽</span
          >
        </div>

        <section class="space-y-2">
          <p class="text-xs font-bold uppercase tracking-wider text-forest-300">
            來源類型
          </p>
          <div
            class="flex w-fit items-center gap-3 rounded-xl border border-forest-50 bg-white p-3 shadow-soft-sm"
          >
            <span class="text-sm font-bold text-forest-600">{{
              sourceLabel(selectedPublicCollection.source)
            }}</span>
          </div>
        </section>

        <section class="space-y-2">
          <p class="text-xs font-bold uppercase text-forest-300">標題</p>
          <h2 class="rounded-xl p-1 text-lg font-bold text-forest-800">
            {{ selectedPublicCollection.title }}
          </h2>
        </section>

        <section class="space-y-2">
          <p class="text-xs font-bold uppercase text-forest-300">標籤</p>
          <div class="flex min-h-8 flex-wrap gap-2">
            <span
              v-for="tag in selectedPublicCollection.tags"
              :key="tag"
              class="rounded-full bg-forest-50 px-3 py-1 text-xs font-bold text-forest-500"
              >#{{ tag }}</span
            >
            <span
              v-if="selectedPublicCollection.tags.length === 0"
              class="p-1 text-xs italic text-forest-200"
              >無標籤</span
            >
          </div>
        </section>

        <section class="space-y-2">
          <p class="text-xs font-bold uppercase text-forest-300">
            連結 (來源 URL)
          </p>
          <a
            :href="selectedPublicCollection.url"
            target="_blank"
            rel="noopener noreferrer"
            class="block truncate rounded-xl border border-forest-50 bg-white p-3 pr-10 font-mono text-sm text-sky-blue shadow-soft-sm"
          >
            {{ selectedPublicCollection.url }}
          </a>
        </section>

        <section class="space-y-2">
          <p class="text-xs font-bold uppercase text-forest-300">
            地點連結 (Google Maps)
          </p>
          <a
            v-if="selectedPublicCollection.mapUrl"
            :href="selectedPublicCollection.mapUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="block truncate rounded-xl border border-forest-50 bg-white p-3 font-mono text-sm text-forest-500 shadow-soft-sm"
            >{{ selectedPublicCollection.mapUrl }}</a
          >
          <p v-else class="p-1 text-xs italic text-forest-200">
            未設定地點連結
          </p>
        </section>

        <section class="space-y-2">
          <p class="text-xs font-bold uppercase text-forest-300">
            店家 / 訂位連結 (可選)
          </p>
          <a
            v-if="selectedPublicCollection.websiteUrl"
            :href="selectedPublicCollection.websiteUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="block truncate rounded-xl border border-forest-50 bg-white p-3 font-mono text-sm text-honey-orange shadow-soft-sm"
            >{{ selectedPublicCollection.websiteUrl }}</a
          >
          <p v-else class="p-1 text-xs italic text-forest-200">
            未設定店家連結
          </p>
        </section>

        <section class="space-y-2">
          <p class="text-xs font-bold uppercase text-forest-300">分類</p>
          <div class="p-1 text-sm font-bold text-forest-600">
            <span class="badge-forest">{{
              selectedPublicCollection.category || "未分類"
            }}</span>
          </div>
        </section>

        <section class="space-y-2">
          <p class="text-xs font-bold uppercase text-forest-300">備註</p>
          <div
            class="min-h-16 rounded-xl border border-forest-50 bg-cream-light p-3 text-sm text-gray-400"
          >
            登入白名單帳號後可查看
          </div>
        </section>

        <section class="space-y-3">
          <p
            class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest-300"
          >
            <ImageIcon :size="14" /> 相關圖片
          </p>
          <div
            class="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-forest-100 bg-forest-50/40 text-forest-300"
            aria-label="圖片僅登入後可查看"
          >
            <ImageIcon :size="24" />
            <p class="mt-2 text-xs">圖片登入後可查看</p>
          </div>
        </section>
      </article>
    </BaseBottomSheet>

    <!-- Lightbox -->
    <BaseImageLightbox
      v-if="!isPublicView"
      :is-open="isLightboxOpen"
      :images="lightboxImages"
      @close="isLightboxOpen = false"
    />

    <!-- Global Loading Overlay -->
    <div
      v-if="isSaving"
      class="fixed inset-0 bg-white/50 backdrop-blur-sm z-[200] flex items-center justify-center"
    >
      <div
        class="w-12 h-12 border-4 border-forest-100 border-t-forest-400 rounded-full animate-spin"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
