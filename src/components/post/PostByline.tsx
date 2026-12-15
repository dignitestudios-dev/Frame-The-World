"use client";

import { useState } from "react";
import { BadgeCheck, MapPin } from "lucide-react";

// The API doesn't return uploader details yet, so unknown fields get stable dummy values
// derived from the post id (the same post always shows the same person).
// Portraits come from randomuser.me's public sample set; if one fails to load we show initials.
const PEOPLE: [string, "men" | "women", number][] = [
  ["Amelia Hart", "women", 44], ["Noah Bennett", "men", 32], ["Sofia Marin", "women", 65], ["Liam Okafor", "men", 75],
  ["Mia Tanaka", "women", 12], ["Lucas Ferreira", "men", 46], ["Zara Ahmed", "women", 90], ["Ethan Walsh", "men", 12],
  ["Chloe Dubois", "women", 28], ["Mateo Rojas", "men", 22], ["Isla Novak", "women", 33], ["Jonas Lindqvist", "men", 54],
  ["Priya Nair", "women", 79], ["Daniel Moreau", "men", 85], ["Aria Chen", "women", 56], ["Felix Romano", "men", 67],
  ["Hannah Meyer", "women", 21], ["Oliver Grant", "men", 41],
];
const PLACES = [
  "Santorini, Greece", "Bali, Indonesia", "Lisbon, Portugal", "Banff, Canada", "Kyoto, Japan", "Dubai, UAE",
  "Amalfi, Italy", "Reykjavik, Iceland", "Cape Town, South Africa", "Maldives", "Queenstown, New Zealand", "Marrakech, Morocco",
];
const HUES = [212, 262, 336, 18, 152, 190, 36, 290];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function bylineFor(item: any) {
  const id = String(item?._id ?? item?.id ?? JSON.stringify(item?.media ?? "x"));
  const h = hash(id);
  const u = item?.user ?? item?.createdBy ?? item?.author ?? {};
  const realName = [u.firstName, u.lastName].filter(Boolean).join(" ") || u.name || u.fullName || "";
  const [pName, g, n] = PEOPLE[h % PEOPLE.length];
  // Demo mode: the live data is mostly test accounts ("Tester"), so show realistic sample people instead.
  void realName;
  const name = pName;
  const realAvatar: string | undefined = u.profileImage?.location ?? u.avatar ?? u.profilePicture ?? u.image ?? undefined;
  void realAvatar;
  const sources = [
    `https://randomuser.me/api/portraits/${g}/${n}.jpg`,
    `https://i.pravatar.cc/150?img=${1 + (h % 70)}`,
  ].filter(Boolean) as string[];
  const avatar = sources[0];
  const clean = (v: unknown) => (typeof v === "string" && /[A-Za-z]/.test(v) ? v.trim() : "");
  const place = clean(item?.location) || clean(item?.media?.address) || PLACES[(h >> 5) % PLACES.length];
  const real = item?.createdAt ? new Date(item.createdAt) : null;
  const date = real && !isNaN(+real) ? real : new Date(Date.now() - ((h >> 9) % 40) * 86_400_000 - ((h >> 3) % 1440) * 60_000);
  const hue = HUES[(h >> 2) % HUES.length];
  return { name, avatar, sources, place, date, hue };
}

function Avatar({ name, sources, hue, size }: { name: string; sources: string[]; hue: number; size: number }) {
  const [tried, setTried] = useState(0);
  const avatar = sources[tried];
  const failed = !avatar;
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const ring = { padding: 2, background: "linear-gradient(135deg,#6CACDF,#0000FE)" };
  return (
    <span className="shrink-0 rounded-full" style={{ ...ring, width: size + 4, height: size + 4 }}>
      {avatar && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatar} alt="" referrerPolicy="no-referrer" onError={() => setTried((t) => t + 1)} className="block rounded-full border-2 border-white object-cover" style={{ width: size, height: size }} />
      ) : (
        <span
          className="flex items-center justify-center rounded-full border-2 border-white font-semibold text-white"
          style={{ width: size, height: size, fontSize: size * 0.38, background: `linear-gradient(135deg, hsl(${hue} 85% 62%), hsl(${(hue + 40) % 360} 80% 42%))` }}
        >
          {initials}
        </span>
      )}
    </span>
  );
}

const F = 22; // concave corner size
// Concave corner drawn as a vector path (a CSS gradient edge looks jagged): white below a quarter-circle arc.
function Fillet({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg width={F} height={F} viewBox={`0 0 ${F} ${F}`} className={className} style={{ overflow: "visible", ...style }} aria-hidden>
      <path d={`M-1 0 V${F} H${F} A${F} ${F} 0 0 1 0 0 Z`} fill="#fff" shapeRendering="geometricPrecision" />
    </svg>
  );
}

/**
 * Curved name tab sitting flush in the bottom-left corner of a post photo: portrait, name, place and date.
 * The card clips the tab's outer corner, so it follows the card's own rounded corner.
 */
export default function PostByline({ item, compact }: { item: any; compact?: boolean }) {
  const b = bylineFor(item);
  const day = b.date.toLocaleDateString([], { day: "numeric", month: "short" });
  const time = b.date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return (
    <div className="pointer-events-none absolute -bottom-px left-0 z-10 max-w-[calc(100%-22px)]">
      <div className="relative flex items-center gap-2.5 rounded-tr-[26px] bg-white pb-[9px] pl-2.5 pr-4 pt-2">
        <Avatar name={b.name} sources={b.sources} hue={b.hue} size={compact ? 30 : 36} />
        <div className="min-w-0 leading-tight">
          <p className="flex items-center gap-1 whitespace-nowrap text-[13px] font-bold text-gray-900">
            <span className="truncate">{b.name}</span>
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 fill-[#0000FE] text-white" />
          </p>
          <p className="flex items-center gap-1 whitespace-nowrap text-[10.5px] text-gray-500">
            <MapPin className="h-2.5 w-2.5 shrink-0 text-[#6CACDF]" />
            <span className="truncate">{b.place}</span>
          </p>
          <p className="whitespace-nowrap text-[10px] text-gray-400">{compact ? day : `${day} · ${time}`}</p>
        </div>
        {/* concave corner where the tab meets the bottom edge; overlaps the tab by 1px so there is no seam */}
        <Fillet className="absolute bottom-0" style={{ right: -(F - 1) }} />
        {/* matching concave corner on the top-left, flaring the tab up along the photo's left edge */}
        <Fillet className="absolute left-0" style={{ bottom: "calc(100% - 1px)" }} />
      </div>
    </div>
  );
}
