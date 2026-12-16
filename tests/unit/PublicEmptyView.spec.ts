import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import PublicEmptyView from "../../src/views/PublicEmptyView.vue";

const { mockRoute, routerPush } = vi.hoisted(() => ({
  mockRoute: {
    params: { id: "trip-123" },
    meta: { publicTab: "booking" as string },
  },
  routerPush: vi.fn(),
}));

vi.mock("vue-router", () => ({
  useRoute: () => mockRoute,
  useRouter: () => ({ push: routerPush }),
}));

describe("PublicEmptyView", () => {
  it.each([
    ["booking", "預訂資訊"],
    ["expense", "旅程記帳"],
    ["preparation", "準備清單"],
    ["setting", "更多設定"],
  ])("shows a read-only explanation for %s", (tab, title) => {
    mockRoute.meta.publicTab = tab;
    const wrapper = mount(PublicEmptyView);

    expect(wrapper.text()).toContain(title);
    expect(wrapper.text()).toContain("公開瀏覽不會載入私人資料");
    expect(wrapper.text()).toContain("唯讀頁面");
  });

  it("returns to the shared public itinerary", async () => {
    mockRoute.meta.publicTab = "booking";
    const wrapper = mount(PublicEmptyView);
    await wrapper.find("button").trigger("click");

    expect(routerPush).toHaveBeenCalledWith("/public/trip-123/plan");
  });
});
