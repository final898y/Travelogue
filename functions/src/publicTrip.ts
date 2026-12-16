type ActivityInput = {
  title?: unknown;
  time?: unknown;
  category?: unknown;
};

export type PublicTrip = {
  title: string;
  startDate: string;
  endDate: string;
  days: Array<{
    date: string;
    activities: Array<{ title: string; time: string; category: string }>;
  }>;
  collections: Array<{
    id: string;
    title: string;
    url: string;
    mapUrl?: string;
    websiteUrl?: string;
    source: string;
    category?: string;
    tags: string[];
  }>;
};

/** Build a strict allowlist projection; private fields never enter publicTrips. */
export function createPublicTrip(
  trip: Record<string, unknown>,
  plans: Array<{ date?: unknown; activities?: unknown }>,
  collections: Array<Record<string, unknown>> = [],
): PublicTrip | null {
  if (trip.isPublic !== true) return null;

  const days = plans
    .filter((plan) => typeof plan.date === "string")
    .map((plan) => ({
      date: plan.date as string,
      activities: (Array.isArray(plan.activities) ? plan.activities : [])
        .filter(
          (activity): activity is ActivityInput =>
            typeof activity === "object" && activity !== null,
        )
        .filter(
          (activity) =>
            typeof activity.title === "string" &&
            typeof activity.time === "string" &&
            typeof activity.category === "string",
        )
        .map((activity) => ({
          title: activity.title as string,
          time: activity.time as string,
          category: activity.category as string,
        })),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const publicCollections = collections
    .filter(
      (item) =>
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.url === "string" &&
        typeof item.source === "string",
    )
    .map((item) => ({
      id: item.id as string,
      title: item.title as string,
      url: item.url as string,
      ...(typeof item.mapUrl === "string" ? { mapUrl: item.mapUrl } : {}),
      ...(typeof item.websiteUrl === "string"
        ? { websiteUrl: item.websiteUrl }
        : {}),
      source: item.source as string,
      ...(typeof item.category === "string" ? { category: item.category } : {}),
      tags: Array.isArray(item.tags)
        ? item.tags.filter((tag): tag is string => typeof tag === "string")
        : [],
    }));

  return {
    title: typeof trip.title === "string" ? trip.title : "",
    startDate: typeof trip.startDate === "string" ? trip.startDate : "",
    endDate: typeof trip.endDate === "string" ? trip.endDate : "",
    days,
    collections: publicCollections,
  };
}
