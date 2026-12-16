export interface PublicActivity {
  title: string;
  time: string;
  category: "sight" | "food" | "transport" | "hotel";
}

export interface PublicTripDay {
  date: string;
  activities: PublicActivity[];
}

export interface PublicCollection {
  id: string;
  title: string;
  url: string;
  mapUrl?: string;
  websiteUrl?: string;
  source: "threads" | "instagram" | "web" | "youtube" | "other";
  category?: string;
  tags: string[];
  note?: never;
  images?: never;
}

export interface PublicTrip {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  days: PublicTripDay[];
  collections: PublicCollection[];
}
