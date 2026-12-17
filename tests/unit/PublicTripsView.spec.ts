import { beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import PublicTripsView from "../../src/views/PublicTripsView.vue";

const { getDocs, routerPush } = vi.hoisted(() => ({
  getDocs: vi.fn(),
  routerPush: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  collection: vi.fn(),
  getDocs,
}));

vi.mock("../../src/services/firebase", () => ({ db: {} }));
vi.mock("vue-router", () => ({ useRouter: () => ({ push: routerPush }) }));

describe("PublicTripsView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getDocs.mockResolvedValue({
      docs: [
        {
          id: "trip-1",
          data: () => ({
            title: "Tokyo",
            startDate: "2026-04-10",
            endDate: "2026-04-13",
            days: [{ date: "2026-04-10", activities: [{ title: "Museum" }] }],
            collections: [{ id: "item-1", title: "Cafe" }],
            bookings: [{ confirmationNo: "private" }],
          }),
        },
      ],
    });
  });

  it("lists public trips without rendering private fields", async () => {
    const wrapper = mount(PublicTripsView);
    await flushPromises();

    expect(wrapper.text()).toContain("Tokyo");
    expect(wrapper.text()).not.toContain("private");
  });

  it("opens the shared plan page for the selected trip", async () => {
    const wrapper = mount(PublicTripsView);
    await flushPromises();

    await wrapper.find("section button").trigger("click");

    expect(routerPush).toHaveBeenCalledWith("/public/trip-1/plan");
  });
});
