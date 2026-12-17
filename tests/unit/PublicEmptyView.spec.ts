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
    ["booking", "預訂資訊", "東京往返航班"],
    ["expense", "旅程記帳", "旅程支出總覽"],
    ["preparation", "準備清單", "確認護照與旅行文件"],
    ["setting", "更多功能", "旅程資料管理"],
  ])("shows a sample feature preview for %s", (tab, title, sample) => {
    mockRoute.meta.publicTab = tab;
    const wrapper = mount(PublicEmptyView);

    expect(wrapper.text()).toContain(title);
    expect(wrapper.text()).toContain(sample);
    expect(wrapper.text()).toContain("這是功能示意");
    expect(wrapper.text()).toContain("並非真實旅程資料");
    expect(wrapper.text()).toContain("登入以使用完整功能");
  });

  it("returns to the shared public itinerary", async () => {
    mockRoute.meta.publicTab = "booking";
    const wrapper = mount(PublicEmptyView);
    await wrapper.find("button").trigger("click");

    expect(routerPush).toHaveBeenCalledWith("/public/trip-123/plan");
  });
});
