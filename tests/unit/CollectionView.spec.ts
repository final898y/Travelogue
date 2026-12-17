import { beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createTestingPinia } from "@pinia/testing";
import CollectionView from "../../src/views/CollectionView.vue";
import { useCollectionStore } from "../../src/stores/collectionStore";

const { mockRoute, mockRouter, getDoc, doc } = vi.hoisted(() => ({
  mockRoute: {
    params: { id: "trip-123" },
    meta: {} as Record<string, unknown>,
  },
  mockRouter: { push: vi.fn() },
  getDoc: vi.fn(),
  doc: vi.fn(),
}));

vi.mock("vue-router", () => ({
  useRoute: () => mockRoute,
  useRouter: () => mockRouter,
}));
vi.mock("firebase/firestore", () => ({ getDoc, doc }));
vi.mock("../../src/services/firebase", () => ({ db: {} }));

vi.mock("../../src/assets/icons", () => ({
  ChevronLeft: { template: "<svg />" },
  AtSign: { template: "<svg />" },
  Instagram: { template: "<svg />" },
  Globe: { template: "<svg />" },
  Youtube: { template: "<svg />" },
  MoreHorizontal: { template: "<svg />" },
  Plus: { template: "<svg />" },
  MapPin: { template: "<svg />" },
  Bookmark: { template: "<svg />" },
  ExternalLink: { template: "<svg />" },
  ImageIcon: { template: "<svg />" },
}));

const stubs = {
  BaseBottomSheet: {
    template: "<div class='stub-bottom-sheet'><slot /></div>",
    props: ["isOpen"],
  },
  CollectionForm: {
    template: "<div class='stub-collection-form' />",
    props: ["initialData"],
  },
  BaseImageLightbox: { template: "<div class='stub-lightbox' />" },
};

describe("CollectionView", () => {
  let pinia: ReturnType<typeof createTestingPinia>;

  beforeEach(() => {
    mockRoute.meta = {};
    mockRoute.params.id = "trip-123";
    vi.clearAllMocks();
    pinia = createTestingPinia({
      createSpy: vi.fn,
      initialState: { collection: { collections: [], loading: false } },
    });
  });

  const mountView = () =>
    mount(CollectionView, { global: { plugins: [pinia], stubs } });

  it("adds a collection with its generated id", async () => {
    const wrapper = mountView();
    const store = useCollectionStore();
    const vm = wrapper.vm as unknown as {
      openEditSheet: () => void;
      handleSaveCollection: (item: {
        id: string;
        title: string;
        url: string;
      }) => Promise<void>;
    };

    vm.openEditSheet();
    const item = {
      id: "new-uuid-123",
      title: "New place",
      url: "https://example.com",
    };
    await vm.handleSaveCollection(item);

    expect(store.addCollection).toHaveBeenCalledWith("trip-123", item);
    expect(store.updateCollection).not.toHaveBeenCalled();
  });

  it("updates an existing collection", async () => {
    const wrapper = mountView();
    const store = useCollectionStore();
    const vm = wrapper.vm as unknown as {
      openEditSheet: (item: {
        id: string;
        title: string;
        url: string;
        tags: string[];
      }) => void;
      handleSaveCollection: (item: {
        id: string;
        title: string;
        url: string;
        tags: string[];
      }) => Promise<void>;
    };
    const item = {
      id: "existing-id",
      title: "Old title",
      url: "https://old.example",
      tags: [],
    };

    vm.openEditSheet(item);
    const updated = { ...item, title: "Updated title" };
    await vm.handleSaveCollection(updated);

    expect(store.updateCollection).toHaveBeenCalledWith(
      "trip-123",
      item.id,
      updated,
    );
    expect(store.addCollection).not.toHaveBeenCalled();
  });

  it("opens public collection details while keeping note and image slots private", async () => {
    mockRoute.meta = { publicView: true, publicTab: "collection" };
    doc.mockReturnValue({ path: "publicTrips/trip-123" });
    getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({
        collections: [
          {
            id: "collection-1",
            title: "Public cafe",
            url: "https://example.com",
            source: "web",
            category: "food",
            tags: ["coffee"],
          },
        ],
      }),
    });

    const wrapper = mountView();
    await flushPromises();
    await wrapper.find(".card-base.group").trigger("click");

    expect(wrapper.text()).toContain("Public cafe");
    expect(wrapper.text()).toContain("連結 (來源 URL)");
    expect(wrapper.text()).toContain("地點連結 (Google Maps)");
    expect(wrapper.text()).toContain("登入白名單帳號後可查看");
    expect(wrapper.text()).toContain("圖片登入後可查看");
  });
});
