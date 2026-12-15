import { pick, seededRandom } from "@/lib/mock";
import type { BrandKit } from "@/store/brandStore";

export type Platform = "instagram" | "facebook" | "whatsapp" | "linkedin";
export type Tone = "inspiring" | "luxury" | "friendly" | "urgent";

export const PLATFORMS: { id: Platform; label: string }[] = [
  { id: "instagram", label: "Instagram" },
  { id: "facebook", label: "Facebook" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "linkedin", label: "LinkedIn" },
];

export const TONES: { id: Tone; label: string }[] = [
  { id: "inspiring", label: "Inspiring" },
  { id: "luxury", label: "Luxury" },
  { id: "friendly", label: "Friendly" },
  { id: "urgent", label: "Limited-time" },
];

type Ctx = {
  platform: Platform;
  tone: Tone;
  location: string;
  categories: string[];
  brand: BrandKit;
  nonce: number;
};

const OPENERS: Record<Tone, string[]> = {
  inspiring: [
    "Some places don't just change your view, they change you.",
    "The world is bigger, bluer and kinder than you remember.",
    "Wander far enough and you'll find the version of yourself you've been looking for.",
  ],
  luxury: [
    "Unhurried mornings. Impeccable service. Views that stay with you.",
    "Where every detail is arranged so you can simply arrive and exhale.",
    "Refined, private, unforgettable. This is travel, elevated.",
  ],
  friendly: [
    "Okay, who's coming with me? Because this view is unreal.",
    "Not to brag, but my clients keep sending me thank-you notes from here.",
    "Consider this your sign to finally book that trip.",
  ],
  urgent: [
    "Only a few spots left for this one.",
    "Rates like this don't last. Here's your nudge.",
    "Booking window closing soon for this stunning escape.",
  ],
};

const BODIES = (loc: string, cat: string) => [
  `${loc} is made for ${cat}: slow days, golden light, and memories that don't need a filter.`,
  `Spend a few days in ${loc} and you'll understand why my clients keep coming back for more.`,
  `I've handpicked the stays, the guides and the moments in ${loc} so you only have to enjoy it.`,
];

const CTAS: Record<Tone, string[]> = {
  inspiring: ["Let's design your journey.", "Your story starts with one message."],
  luxury: ["Enquire for a bespoke itinerary.", "Private consultations now open."],
  friendly: ["Send me a DM and let's plan it!", "Drop me a message, I'd love to help."],
  urgent: ["Message me today to hold your dates.", "Book before it's gone."],
};

const EMOJI: Record<Tone, string[]> = {
  inspiring: ["✨", "🌍", "🧭"],
  luxury: ["🥂", "✨", "🏝️"],
  friendly: ["😍", "🌴", "💬"],
  urgent: ["⏳", "🔥", "✈️"],
};

function hashtags(loc: string, cats: string[], brand: BrandKit, platform: Platform): string {
  const clean = (s: string) => "#" + s.replace(/[^a-zA-Z0-9]/g, "");
  const tags = [
    loc && loc !== "this destination" ? clean(loc.split(",")[0]) : "#Wanderlust",
    ...cats.slice(0, 2).map(clean),
    "#TravelAdvisor",
    "#FrameTheWorld",
    "#TravelInspiration",
    "#LuxuryTravel",
    brand.agencyName ? clean(brand.agencyName) : "",
  ].filter(Boolean);
  const unique = Array.from(new Set(tags));
  return (platform === "instagram" ? unique : unique.slice(0, 3)).join(" ");
}

export function generateCaption({ platform, tone, location, categories, brand, nonce }: Ctx): string {
  const loc = location?.trim() || "this destination";
  const cat = categories[0]?.toLowerCase() || "slow travel";
  const rand = seededRandom(`${platform}:${tone}:${loc}:${nonce}`);
  const opener = pick(rand, OPENERS[tone]);
  const body = pick(rand, BODIES(loc, cat));
  const cta = pick(rand, CTAS[tone]);
  const [e1, e2] = [pick(rand, EMOJI[tone]), pick(rand, EMOJI[tone])];
  const contact = [brand.phone, brand.website].filter(Boolean).join(" · ");

  switch (platform) {
    case "instagram":
      return `${e1} ${opener}\n\n${body}\n\n${cta} ${e2}\n📩 ${brand.instagram || brand.email}\n\n${hashtags(loc, categories, brand, platform)}`;
    case "facebook":
      return `${opener}\n\n${body}\n\n${cta}\n${contact ? `\n${brand.agencyName}: ${contact}` : ""}\n\n${hashtags(loc, categories, brand, platform)}`;
    case "whatsapp":
      return `${e1} *${loc}*\n${opener}\n\n${cta}\nReply to this message or call ${brand.phone} ${e2}`;
    case "linkedin":
      return `${opener.replace(/!$/, ".")}\n\nAs a travel advisor, I see the same thing every season: clients remember the moments, not the logistics. ${body}\n\nIf you're planning ${loc} for your team, family or clients, ${cta.toLowerCase()}\n\n${brand.agencyName} · ${brand.website}\n\n${hashtags(loc, categories, brand, platform)}`;
  }
}
