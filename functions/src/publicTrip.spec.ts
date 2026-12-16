import { describe, expect, it } from "vitest";
import { createPublicTrip } from "./publicTrip.js";

describe("createPublicTrip", () => {
  it("only copies the approved itinerary fields", () => {
    const result = createPublicTrip(
      {
        isPublic: true,
        title: "Tokyo",
        startDate: "2026-12-01",
        endDate: "2026-12-02",
        members: [{ name: "Private name" }],
        bookings: [{ confirmationNo: "PRIVATE" }],
      },
      [
        {
          date: "2026-12-01",
          activities: [
            {
              title: "Museum",
              time: "10:00",
              category: "sight",
              address: "Private address",
              note: "Private note",
              images: [{ url: "private-image" }],
            },
          ],
        },
      ],
      [
        {
          id: "item-1",
          title: "Cafe",
          url: "https://example.com",
          source: "web",
          category: "food",
          tags: ["coffee"],
          note: "PRIVATE",
          images: [{ url: "private-image" }],
        },
      ],
    );

    expect(result).toEqual({
      title: "Tokyo",
      startDate: "2026-12-01",
      endDate: "2026-12-02",
      days: [
        {
          date: "2026-12-01",
          activities: [{ title: "Museum", time: "10:00", category: "sight" }],
        },
      ],
      collections: [
        {
          id: "item-1",
          title: "Cafe",
          url: "https://example.com",
          source: "web",
          category: "food",
          tags: ["coffee"],
        },
      ],
    });
  });

  it("does not create a public copy unless explicitly enabled", () => {
    expect(createPublicTrip({ title: "Private" }, [])).toBeNull();
  });
});
