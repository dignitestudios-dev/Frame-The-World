import { DEFAULT_BRAND } from "@/store/brandStore";
import type { SharedBoard } from "@/store/shareStore";

const day = 86_400_000;

const photos = (items: [string, string][]) =>
  items.map(([n, caption]) => ({ id: `demo-${n}`, url: `/images/samples/${n}.jpg`, caption }));

/** Realistic example boards so the Client Boards screen never looks empty. */
export const DEMO_BOARDS: SharedBoard[] = [
  {
    token: "demo",
    frameId: "demo-frame-1",
    title: "A Blue-Water Escape",
    location: "Santorini, Greece",
    cover: "/images/samples/santorini.jpg",
    photos: photos([
      ["santorini", "Blue domes over the caldera, steps from your suite"],
      ["positano", "Day trip: pastel Positano from the water"],
      ["maldives", "Final stop: a private-island lagoon"],
    ]),
    message:
      "Hi Emma & Jack! Here are the places I'd love to build your anniversary trip around. Take a look and tell me which ones feel most like you two.",
    brand: DEFAULT_BRAND,
    createdAt: new Date(Date.now() - 9 * day).toISOString(),
    expiresAt: new Date(Date.now() + 21 * day).toISOString(),
    revoked: false,
    views: 128,
    uniqueViewers: 3,
    lastViewedAt: new Date(Date.now() - 3 * 3_600_000).toISOString(),
  },
  {
    token: "demo-lakes",
    frameId: "demo-frame-2",
    title: "Wild Landscapes Retreat",
    location: "Iceland, Switzerland & Bali",
    cover: "/images/samples/iceland.jpg",
    photos: photos([
      ["iceland", "Walk behind the waterfall at golden hour"],
      ["swiss-alps", "Alpine meadows and a mountain hut lunch"],
      ["bali", "Rice-terrace mornings above Tegallalang"],
    ]),
    message: "Here's a first look at the nature trip for the Okafor family. Early starts, big views and slow evenings.",
    brand: DEFAULT_BRAND,
    createdAt: new Date(Date.now() - 20 * day).toISOString(),
    expiresAt: new Date(Date.now() - 2 * day).toISOString(),
    revoked: false,
    views: 41,
    uniqueViewers: 2,
    lastViewedAt: new Date(Date.now() - 4 * day).toISOString(),
  },
];
