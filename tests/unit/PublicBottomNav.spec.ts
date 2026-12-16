import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import BottomNav from "../../src/components/ui/BottomNav.vue";

const { mockRoute } = vi.hoisted(() => ({
  mockRoute: {
    params: { id: "trip-123" },
    path: "/public/trip-123/plan",
    name: "public-plan",
    meta: { publicView: true, publicTab: "plan" },
    fullPath: "/public/trip-123/plan",
  },
}));

vi.mock("vue-router", () => ({ useRoute: () => mockRoute }));

describe("public BottomNav", () => {
  it("shows all seven tabs and links private tabs to read-only pages", () => {
    const wrapper = mount(BottomNav, {
      global: {
        stubs: {
          RouterLink: {
            template: '<a :to="$attrs.to"><slot /></a>',
          },
        },
      },
    });

    const links = wrapper.findAll("a");
    const bookingLink = links.find((link) =>
      link.attributes("to")?.endsWith("/booking"),
    );

    expect(links).toHaveLength(7);
    expect(bookingLink?.attributes("to")).toBe("/public/trip-123/booking");
    expect(bookingLink?.classes()).not.toContain("pointer-events-none");
  });
});
