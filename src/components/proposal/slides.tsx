"use client";

import type { CSSProperties } from "react";
import type { BrandKit } from "@/store/brandStore";

export const SLIDE_W = 1280;
export const SLIDE_H = 720;

export type ThemeId = "classic" | "midnight" | "editorial";

export const THEMES: Record<ThemeId, { label: string; bg: string; fg: string; muted: string; serif: boolean }> = {
  classic: { label: "Classic", bg: "#FFFFFF", fg: "#0F172A", muted: "#64748B", serif: false },
  midnight: { label: "Midnight", bg: "#0B1020", fg: "#F8FAFC", muted: "#94A3B8", serif: false },
  editorial: { label: "Editorial", bg: "#F5F0E8", fg: "#2B2118", muted: "#7A6A58", serif: true },
};

export type Slide =
  | { id: string; kind: "cover" }
  | { id: string; kind: "note" }
  | { id: string; kind: "photo"; url: string; caption: string }
  | { id: string; kind: "grid"; urls: string[] }
  | { id: string; kind: "contact" };

export type DeckMeta = {
  title: string;
  location: string;
  client: string;
  note: string;
  cover: string;
  date: string;
};

const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

function Img({ src, style }: { src: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" crossOrigin="anonymous" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", ...style }} />;
}

function BrandMark({ brand, color }: { brand: BrandKit; color: string }) {
  if (brand.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={brand.logo} alt="" style={{ height: 40, maxWidth: 180, objectFit: "contain" }} />;
  }
  const mono = brand.agencyName.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, color }}>
      <div style={{ width: 40, height: 40, borderRadius: 40, background: brand.primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16 }}>{mono}</div>
      <span style={{ fontWeight: 700, fontSize: 18 }}>{brand.agencyName}</span>
    </div>
  );
}

export function SlideView({
  slide, theme, brand, meta, index, total,
}: { slide: Slide; theme: ThemeId; brand: BrandKit; meta: DeckMeta; index: number; total: number }) {
  const t = THEMES[theme];
  const font = t.serif ? SERIF : SANS;
  const root: CSSProperties = { width: SLIDE_W, height: SLIDE_H, position: "relative", overflow: "hidden", background: t.bg, color: t.fg, fontFamily: font };
  const dark = theme === "midnight";
  const num = String(index).padStart(2, "0");

  const footer = (light?: boolean) => (
    <div style={{ position: "absolute", left: 56, right: 56, bottom: 26, display: "flex", justifyContent: "space-between", fontSize: 13, letterSpacing: 2, textTransform: "uppercase", color: light ? "rgba(255,255,255,0.8)" : t.muted, fontFamily: SANS }}>
      <span>{brand.agencyName}</span>
      <span>{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
    </div>
  );

  if (slide.kind === "cover") {
    return (
      <div style={{ ...root, color: "#fff", background: "#0b0f1a" }}>
        <div style={{ position: "absolute", inset: 0 }}><Img src={meta.cover} /></div>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(5,10,25,0.86) 0%, rgba(5,10,25,0.5) 48%, rgba(5,10,25,0) 80%)" }} />
        <div style={{ position: "absolute", inset: 26, border: "1.5px solid rgba(255,255,255,0.55)" }} />
        <div style={{ position: "absolute", left: 76, top: 70 }}><BrandMark brand={brand} color="#fff" /></div>
        <div style={{ position: "absolute", right: 70, top: 76, fontSize: 14, letterSpacing: 8, textTransform: "uppercase", writingMode: "vertical-rl", fontFamily: SANS, opacity: 0.9 }}>Travel Proposal · {meta.date}</div>
        <div style={{ position: "absolute", left: 76, bottom: 92, width: 760 }}>
          <div style={{ display: "inline-block", background: brand.secondary, color: "#fff", fontSize: 15, letterSpacing: 4, textTransform: "uppercase", fontWeight: 700, padding: "9px 20px", fontFamily: SANS }}>
            {meta.client ? `Prepared for ${meta.client}` : "Your journey"}
          </div>
          <div style={{ fontSize: meta.title.length > 22 ? 78 : 104, fontWeight: 800, lineHeight: 0.98, marginTop: 24, letterSpacing: -3, textTransform: "uppercase" }}>{meta.title}</div>
          {meta.location && <div style={{ marginTop: 26, fontSize: 24, opacity: 0.92, fontFamily: SANS }}>{meta.location}</div>}
        </div>
      </div>
    );
  }

  if (slide.kind === "note") {
    return (
      <div style={root}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "44%", background: brand.primary }} />
        <div style={{ position: "absolute", left: 70, top: 86, width: 420, height: 520, background: "#fff", padding: 16, boxShadow: "0 30px 70px rgba(0,0,0,0.35)", transform: "rotate(-3deg)" }}>
          <div style={{ width: "100%", height: 424, overflow: "hidden" }}><Img src={meta.cover} /></div>
          <div style={{ marginTop: 18, textAlign: "center", fontFamily: "'Segoe Script','Snell Roundhand','Brush Script MT',cursive", fontSize: 30, color: "#222", fontStyle: "italic" }}>{meta.location || meta.title}</div>
        </div>
        <div style={{ position: "absolute", left: "49%", right: 70, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 120, lineHeight: 0.6, color: brand.secondary, fontWeight: 800, height: 60 }}>&ldquo;</div>
          <div style={{ fontSize: 15, letterSpacing: 6, textTransform: "uppercase", color: brand.primary, fontWeight: 700, fontFamily: SANS, marginTop: 26 }}>A note from your advisor</div>
          <div style={{ marginTop: 20, fontSize: 32, lineHeight: 1.38, fontWeight: 500 }}>{meta.note}</div>
          <div style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 16, fontFamily: SANS }}>
            <span style={{ width: 46, height: 3, background: brand.secondary }} />
            <span style={{ fontSize: 18, fontWeight: 700 }}>{brand.agencyName}</span>
          </div>
        </div>
        {footer()}
      </div>
    );
  }

  if (slide.kind === "photo") {
    const v = index % 3;
    if (v === 1) {
      return (
        <div style={root}>
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "64%" }}><Img src={slide.url} /></div>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "36%", background: dark ? "#141b30" : brand.primary }} />
          <div style={{ position: "absolute", left: 56, top: 60, fontSize: 150, fontWeight: 800, lineHeight: 1, color: "rgba(255,255,255,0.22)", fontFamily: SANS }}>{num}</div>
          {slide.caption && <div style={{ position: "absolute", left: 56, right: "68%", bottom: 90, color: "#fff", fontSize: 30, lineHeight: 1.28, fontWeight: 600 }}>{slide.caption}</div>}
          <div style={{ position: "absolute", left: 56, bottom: 60, width: 56, height: 4, background: brand.secondary }} />
          {footer(true)}
        </div>
      );
    }
    if (v === 2) {
      return (
        <div style={{ ...root, background: dark ? "#10172b" : `color-mix(in srgb, ${brand.primary} 12%, ${t.bg})` }}>
          <div style={{ position: "absolute", left: 120, top: 64, width: 640, height: 560, background: "#fff", padding: 18, boxShadow: "0 30px 70px rgba(0,0,0,0.28)", transform: "rotate(-2.5deg)" }}>
            <div style={{ width: "100%", height: "100%", overflow: "hidden" }}><Img src={slide.url} /></div>
          </div>
          <div style={{ position: "absolute", left: 830, right: 64, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontSize: 15, letterSpacing: 6, textTransform: "uppercase", color: brand.secondary, fontWeight: 700, fontFamily: SANS }}>Moment {num}</div>
            <div style={{ marginTop: 18, fontSize: 32, lineHeight: 1.3, fontWeight: 600 }}>{slide.caption || meta.location || meta.title}</div>
          </div>
          {footer()}
        </div>
      );
    }
    return (
      <div style={root}>
        <div style={{ position: "absolute", inset: 0 }}><Img src={slide.url} /></div>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.7) 100%)" }} />
        {slide.caption && (
          <div style={{ position: "absolute", left: 56, bottom: 66, maxWidth: 720, padding: "26px 32px", background: "rgba(255,255,255,0.92)", color: "#111", boxShadow: "0 20px 50px rgba(0,0,0,0.3)" }}>
            <div style={{ fontSize: 13, letterSpacing: 5, textTransform: "uppercase", color: brand.primary, fontWeight: 700, fontFamily: SANS }}>Moment {num}</div>
            <div style={{ marginTop: 8, fontSize: 28, lineHeight: 1.28, fontWeight: 600 }}>{slide.caption}</div>
          </div>
        )}
        {footer(true)}
      </div>
    );
  }

  if (slide.kind === "grid") {
    const urls = slide.urls.slice(0, 6);
    const tilt = [-2, 1.5, -1, 2, -1.5, 1];
    return (
      <div style={{ ...root, background: dark ? "#10172b" : `color-mix(in srgb, ${brand.primary} 10%, ${t.bg})` }}>
        <div style={{ position: "absolute", left: 64, top: 56 }}>
          <div style={{ fontSize: 15, letterSpacing: 6, textTransform: "uppercase", color: brand.secondary, fontWeight: 700, fontFamily: SANS }}>Highlights</div>
          <div style={{ fontSize: 52, fontWeight: 800, marginTop: 8, letterSpacing: -1.5 }}>A glimpse of {meta.location || meta.title}</div>
        </div>
        <div style={{ position: "absolute", left: 64, right: 64, top: 190, bottom: 70, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(2, 1fr)", gap: 22 }}>
          {urls.map((u, i) => (
            <div key={i} style={{ background: "#fff", padding: 10, boxShadow: "0 12px 30px rgba(0,0,0,0.2)", transform: `rotate(${tilt[i % 6]}deg)` }}>
              <div style={{ width: "100%", height: "100%", overflow: "hidden" }}><Img src={u} /></div>
            </div>
          ))}
        </div>
        {footer()}
      </div>
    );
  }

  return (
    <div style={{ ...root, color: "#fff", background: "#0b0f1a" }}>
      <div style={{ position: "absolute", inset: 0 }}><Img src={meta.cover} /></div>
      <div style={{ position: "absolute", inset: 0, background: "rgba(6,12,30,0.72)" }} />
      <div style={{ position: "absolute", inset: 26, border: "1.5px solid rgba(255,255,255,0.45)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 80 }}>
        <div style={{ fontSize: 15, letterSpacing: 8, textTransform: "uppercase", color: brand.secondary, fontWeight: 700, fontFamily: SANS }}>Next steps</div>
        <div style={{ fontSize: 76, fontWeight: 800, marginTop: 14, letterSpacing: -2, textTransform: "uppercase" }}>Let&apos;s make it happen</div>
        <div style={{ fontSize: 22, opacity: 0.88, marginTop: 16, maxWidth: 640, lineHeight: 1.5, fontFamily: SANS }}>
          Tell me which moments you love and I&apos;ll build a complete itinerary with flights, stays and experiences.
        </div>
        <div style={{ marginTop: 40, display: "flex", gap: 18, fontSize: 20, fontFamily: SANS }}>
          {[brand.phone, brand.email, brand.website].filter(Boolean).map((x) => (
            <span key={x} style={{ border: "1.5px solid rgba(255,255,255,0.7)", borderRadius: 999, padding: "12px 26px" }}>{x}</span>
          ))}
        </div>
        <div style={{ marginTop: 44 }}><BrandMark brand={brand} color="#fff" /></div>
      </div>
    </div>
  );
}
