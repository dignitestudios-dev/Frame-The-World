"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  Armchair, ArrowRight, AtSign, Camera, Globe, Headset, Heart, Hotel, MapPin, Phone, Plane, Search, ShieldCheck,
  Sparkles, MousePointerClick, Mail,
} from "lucide-react";
import qrcode from "qrcode-generator";
import type { BrandKit } from "@/store/brandStore";

// ─── Formats ────────────────────────────────────────────────────────────────

export type FormatId =
  | "ig-post"
  | "ig-square"
  | "ig-story"
  | "fb-post"
  | "wa-status"
  | "pinterest"
  | "linkedin"
  | "email"
  | "flyer";

export const FORMATS: Record<FormatId, { label: string; w: number; h: number }> = {
  "ig-post": { label: "Instagram Post", w: 1080, h: 1350 },
  "ig-square": { label: "Instagram Square", w: 1080, h: 1080 },
  "ig-story": { label: "Instagram Story", w: 1080, h: 1920 },
  "fb-post": { label: "Facebook Post", w: 1200, h: 630 },
  "wa-status": { label: "WhatsApp Status", w: 1080, h: 1920 },
  pinterest: { label: "Pinterest Pin", w: 1000, h: 1500 },
  linkedin: { label: "LinkedIn Post", w: 1200, h: 627 },
  email: { label: "Email Banner", w: 1200, h: 400 },
  flyer: { label: "A4 Flyer", w: 1240, h: 1754 },
};

/** Formats exported by the One-Tap Marketing Kit. */
export const KIT_FORMATS: FormatId[] = ["ig-post", "ig-story", "fb-post", "wa-status", "pinterest", "linkedin"];

// ─── Props ──────────────────────────────────────────────────────────────────

export type CreativeText = {
  headline: string;
  sub: string;
  cta: string;
  price: string;
  tag: string;
  bullets: string[];
  /** Named free-form fields, used by layouts where every element is editable / removable. */
  fields: Record<string, string>;
};

export type CreativeStyle = {
  primary: string;
  secondary: string;
  serif: boolean;
  logoPos: "left" | "right" | "center";
  /** Logo size multiplier, 0.6 – 2. */
  logoSize: number;
  showLogo: boolean;
  showContact: boolean;
  overlay: number; // 0.4 – 1.4 multiplier
  /** Per-text font choice: text key -> id from FONT_OPTIONS. Missing = the design's own font. */
  fonts?: Record<string, string>;
};

export type CreativeProps = {
  w: number;
  h: number;
  photo: string;
  brand: BrandKit;
  text: CreativeText;
  style: CreativeStyle;
  /** Preview only: text key to show a selection box around (the field being edited). */
  highlight?: string;
};

export type Archetype =
  | "packbags" | "search" | "window" | "framed" | "ad" | "bold"
  | "card" | "cardtop" | "aura" | "journal" | "poster" | "stack"
  | "event" | "flyer" | "wide" | "journey" | "salford" | "notes" | "japan";

/** Which text boxes each layout actually uses, so the editor only shows relevant fields. */
export const ARCH_FIELDS: Record<Archetype, { sub?: string; cta?: string; tag?: string; price?: string; bullets?: string }> = {
  packbags: { sub: "Small line above", tag: "Paragraph", cta: "Button text", bullets: "Features (one per line)" },
  search: { sub: "Handwritten line", bullets: "Services (first 3 on top, next 3 at the bottom)" },
  window: { sub: "Sub-heading", tag: "Small print", cta: "Offer text", price: "Offer value", bullets: "Icon row (3 lines)" },
  framed: { sub: "Handwritten caption", cta: "Button text", bullets: "Icon row (3 lines)" },
  ad: { sub: "Sub-heading", tag: "Small print", cta: "Offer text", price: "Offer value" },
  bold: { cta: "Glass button text" },
  card: { sub: "Label on the photo", tag: "Second line", bullets: "Details (one per line)" },
  cardtop: { sub: "Small label", cta: "Bold line", price: "Big number" },
  aura: { sub: "Top-right tag", tag: "Paragraph" },
  journal: { sub: "Paragraph", tag: "Right caption" },
  poster: { sub: "Centre header", tag: "Right header", cta: "Footer text", bullets: "Paragraph (first line)" },
  stack: { sub: "Paragraph", cta: "Button text", bullets: "Two floating chips (one per line)" },
  event: {}, journey: {}, salford: {}, notes: {}, japan: {},
  flyer: { sub: "Small line above", cta: "Button text", price: "Price", bullets: "Highlights (one per line)" },
  wide: { sub: "Small line above", cta: "Button text", price: "Price badge" },
};


export type FieldSpec = { key: string; label: string; toggle?: boolean; max?: number };

/** Layouts where every element is its own field: edit it, or clear it to remove it. */
export const FIELD_SPECS: Partial<Record<Archetype, FieldSpec[]>> = {
  journey: [
    { key: "date", label: "Top-left label", max: 16 },
    { key: "issue", label: "Top-right label", max: 12 },
    { key: "title", label: "Big title", max: 10 },
    { key: "tag1", label: "Tagline 1", max: 14 },
    { key: "tag2", label: "Tagline 2", max: 14 },
    { key: "tag3", label: "Tagline 3", max: 14 },
    { key: "headline", label: "Headline", max: 26 },
    { key: "body", label: "Paragraph", max: 260 },
  ],
  salford: [
    { key: "credit1", label: "Credit – line 1", max: 20 },
    { key: "credit2", label: "Credit – line 2", max: 20 },
    { key: "h1", label: "Headline – line 1", max: 10 },
    { key: "h2", label: "Headline – line 2", max: 10 },
    { key: "h3", label: "Headline – line 3", max: 10 },
    { key: "h4", label: "Headline – line 4", max: 10 },
    { key: "body1", label: "Paragraph on photo", max: 230 },
    { key: "name1", label: "Big name – line 1", max: 5 },
    { key: "name2", label: "Big name – line 2", max: 5 },
    { key: "mag", label: "Side title", max: 10 },
    { key: "body2", label: "Side paragraph", max: 230 },
  ],
  notes: [
    { key: "title1", label: "Bold title", max: 14 },
    { key: "title2", label: "Light title", max: 14 },
    { key: "tagline", label: "Red banner text", max: 34 },
    { key: "owner", label: "Owner line", max: 30 },
    { key: "gallery", label: "Small photo strip", toggle: true },
    { key: "decor", label: "Blossoms and leaves", toggle: true },
  ],
  japan: [
    { key: "agency", label: "Agency name", max: 24 },
    { key: "title", label: "Giant title", max: 8 },
    { key: "script", label: "Script word", max: 10 },
    { key: "price", label: "Price", max: 8 },
    { key: "per", label: "Price caption", max: 16 },
    { key: "stamps", label: "Postcard strip", toggle: true },
    { key: "place1", label: "Postcard 1 label", max: 14 },
    { key: "place2", label: "Postcard 2 label", max: 14 },
    { key: "place3", label: "Postcard 3 label", max: 14 },
    { key: "place4", label: "Postcard 4 label", max: 14 },
    { key: "feat1", label: "Feature 1", max: 24 },
    { key: "feat2", label: "Feature 2", max: 28 },
    { key: "feat3", label: "Feature 3", max: 24 },
    { key: "phoneLabel", label: "Phone label", max: 14 },
    { key: "phone", label: "Phone", max: 20 },
    { key: "site", label: "Website", max: 28 },
  ],
  event: [
    { key: "handle", label: "Social handle", max: 26 },
    { key: "title1", label: "Title – line 1 (largest)", max: 12 },
    { key: "title2", label: "Title – line 2", max: 14 },
    { key: "title3", label: "Title – line 3 (small)", max: 8 },
    { key: "title4", label: "Title – line 4 (bold)", max: 14 },
    { key: "label", label: "Small label", max: 24 },
    { key: "strong", label: "Bold line", max: 16 },
    { key: "label2", label: "Second label", max: 22 },
    { key: "number", label: "Big number", max: 6 },
    { key: "qr", label: "QR code (links to the website)", toggle: true },
    { key: "visit", label: "Visit text", max: 14 },
    { key: "website", label: "Website", max: 30 },
    { key: "phone1", label: "Phone / WhatsApp 1", max: 18 },
    { key: "phone2", label: "Phone / WhatsApp 2", max: 18 },
    { key: "birds", label: "Flying birds", toggle: true },
    { key: "watermark", label: "Side credit", max: 14 },
  ],
};

// ─── Shared bits ────────────────────────────────────────────────────────────

// System stacks on purpose: exported PNG/PDF files can't load web fonts reliably.
const SANS = "'Helvetica Neue', Helvetica, Arial, system-ui, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const CONDENSED = "Impact, Haettenschweiler, 'Arial Narrow Bold', 'Franklin Gothic Condensed', sans-serif";
const SCRIPT = "'Segoe Script', 'Snell Roundhand', 'Brush Script MT', 'Lucida Handwriting', cursive";

/** Fonts a user can pick per text. System stacks only, so exports match the preview. */
export const FONT_OPTIONS: { id: string; label: string; stack: string }[] = [
  { id: "sans", label: "Modern sans", stack: SANS },
  { id: "humanist", label: "Friendly sans", stack: "'Trebuchet MS', 'Segoe UI', Tahoma, sans-serif" },
  { id: "geometric", label: "Geometric", stack: "'Century Gothic', Futura, 'Avenir Next', 'Trebuchet MS', sans-serif" },
  { id: "wide", label: "Wide sans", stack: "Verdana, Geneva, 'DejaVu Sans', sans-serif" },
  { id: "clean", label: "Clean & light", stack: "Optima, Candara, 'Segoe UI', 'Gill Sans', sans-serif" },
  { id: "serif", label: "Classic serif", stack: SERIF },
  { id: "times", label: "Newspaper serif", stack: "'Times New Roman', Times, serif" },
  { id: "palatino", label: "Elegant serif", stack: "'Palatino Linotype', Palatino, 'Book Antiqua', serif" },
  { id: "garamond", label: "Book serif", stack: "Garamond, Baskerville, 'Baskerville Old Face', 'Times New Roman', serif" },
  { id: "didone", label: "Fashion display", stack: "Didot, 'Bodoni MT', 'Bodoni 72', 'Playfair Display', Georgia, serif" },
  { id: "slab", label: "Slab serif", stack: "Rockwell, 'Roboto Slab', 'Courier New', Georgia, serif" },
  { id: "condensed", label: "Bold condensed", stack: CONDENSED },
  { id: "black", label: "Heavy black", stack: "'Arial Black', 'Helvetica Neue', Arial, sans-serif" },
  { id: "capitals", label: "Engraved capitals", stack: "Copperplate, 'Copperplate Gothic Light', 'Palatino Linotype', serif" },
  { id: "script", label: "Handwritten script", stack: SCRIPT },
  { id: "brush", label: "Brush script", stack: "'Brush Script MT', 'Segoe Script', 'Snell Roundhand', cursive" },
  { id: "casual", label: "Casual", stack: "'Comic Sans MS', 'Chalkboard SE', 'Segoe Print', cursive" },
  { id: "mono", label: "Typewriter", stack: "'Courier New', Courier, monospace" },
];

/** Scale for the portrait designs (tuned on 1080×1350, flexes for squares and stories). */
const pu = (w: number, h: number) => Math.min(w / 1080, h / 1350);
const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, #fff)`;
const shade = (c: string, pct = 30) => `color-mix(in srgb, ${c} ${pct}%, #0a1020)`;
const fitSize = (len: number, maxWidth: number, factor: number, max: number, min: number) =>
  Math.max(min, Math.min(max, maxWidth / (Math.max(len, 1) * factor)));

function splitLast(s: string): [string, string] {
  const words = s.trim().split(/\s+/);
  const last = words.pop() ?? "";
  return [words.join(" "), last];
}

function monogram(name: string) {
  return (
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "FT"
  );
}

const ICONS = [Plane, Hotel, ShieldCheck, Headset, Camera, Armchair];
function Ico({ i, size, color, sw = 1.8 }: { i: number; size: number; color: string; sw?: number }) {
  const C = ICONS[i % ICONS.length];
  return <C size={size} color={color} strokeWidth={sw} />;
}

function Logo({
  brand, style, u, light, size = 56, slot, maxH, maxW,
}: { brand: BrandKit; style: CreativeStyle; u: number; light?: boolean; size?: number; slot?: boolean; maxH?: number; maxW?: number }) {
  if (!style.showLogo) return null;
  let s = size * u * (style.logoSize || 1);
  // Inside a clear zone the logo never grows past it.
  if (maxH) s = Math.min(s, maxH);
  if (maxW && !brand.logo) {
    // monogram + name: estimate the row width and shrink to fit
    const rowW = (k: number) => k + 14 * u + brand.agencyName.length * k * 0.42 * 0.56;
    if (rowW(s) > maxW) s = Math.max(12, (maxW - 14 * u) / (1 + brand.agencyName.length * 0.42 * 0.56));
  }
  const color = light ? "#fff" : "#0f172a";
  const inner = (
    <div data-logo="1" style={{ display: "flex", alignItems: "center", gap: 14 * u, color }}>
      {brand.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logo} alt="" style={{ height: s, maxWidth: maxW ? Math.min(s * 3.4, maxW) : s * 3.4, objectFit: "contain" }} />
      ) : (
        <>
          <div
            style={{
              width: s, height: s, borderRadius: s, background: light ? "rgba(255,255,255,0.18)" : style.primary,
              color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: s * 0.4, border: light ? "1.5px solid rgba(255,255,255,0.7)" : "none",
              letterSpacing: 1,
            }}
          >
            {monogram(brand.agencyName)}
          </div>
          <span style={{ fontWeight: 700, fontSize: s * 0.42, letterSpacing: 0.3 }}>{brand.agencyName}</span>
        </>
      )}
    </div>
  );
  const pos = style.logoPos;
  if (pos === "left") return inner;
  const jc = pos === "center" ? "center" : "flex-end";
  // Inside a stretched slot the logo just aligns itself.
  if (slot) return <div style={{ display: "flex", width: "100%", justifyContent: jc }}>{inner}</div>;
  // In a flow row: "right" swaps places with the other item, "center" floats across the canvas.
  if (pos === "right") return <div style={{ order: 99 }}>{inner}</div>;
  return (
    <>
      <span style={{ width: 1, height: s, flex: "0 0 auto" }} />
      <div style={{ position: "absolute", left: 0, right: 0, display: "flex", justifyContent: jc, padding: `0 ${70 * u}px`, pointerEvents: "none" }}>{inner}</div>
    </>
  );
}

function Contact({
  brand, u, color, size = 24, wrap,
}: { brand: BrandKit; u: number; color: string; size?: number; wrap?: boolean }) {
  const items = [brand.phone, brand.email, brand.website].filter(Boolean);
  return (
    <div
      style={{
        display: "flex", flexWrap: wrap ? "wrap" : "nowrap", gap: `${6 * u}px ${26 * u}px`,
        color, fontSize: size * u, fontWeight: 500, letterSpacing: 0.2, opacity: 0.92,
      }}
    >
      {items.map((t) => (
        <span key={t} style={{ whiteSpace: "nowrap" }}>{t}</span>
      ))}
    </div>
  );
}

function Photo({ src, style }: { src: string; style?: CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      crossOrigin="anonymous"
      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", ...style }}
    />
  );
}

function Fill({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>;
}

function Pill({ text, bg, color, u, size = 30 }: { text: string; bg: string; color: string; u: number; size?: number }) {
  if (!text) return null;
  return (
    <span
      style={{
        display: "inline-block", background: bg, color, fontWeight: 700, fontSize: size * u,
        padding: `${16 * u}px ${38 * u}px`, borderRadius: 999, letterSpacing: 0.4,
      }}
    >
      {text}
    </span>
  );
}

const rootStyle = (w: number, h: number, _serif?: boolean): CSSProperties => ({
  width: w, height: h, position: "relative", overflow: "hidden",
  fontFamily: "inherit", background: "#fff",
});

// ─── 1. Pack Your Bags — airy hero with feature list ────────────────────────

function PackBags(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 64 * u;
  const ov = style.overlay;
  const ink = shade(style.primary, 24);
  const [rest, last] = splitLast(text.headline);
  const fs = fitSize(text.headline.length, 700, 0.56, 106, 54) * u;
  const feats = text.bullets.filter(Boolean).slice(0, 4);
  return (
    <div style={rootStyle(w, h, false)}>
      <Fill><Photo src={photo} /></Fill>
      <Fill
        style={{
          background: `linear-gradient(180deg, rgba(255,255,255,${0.74 * ov}) 0%, rgba(255,255,255,${0.32 * ov}) 34%, rgba(255,255,255,0) 58%, rgba(8,16,32,${0.5 * ov}) 100%)`,
        }}
      />
      <div style={{ position: "absolute", left: pad, right: pad, top: pad * 0.8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Logo brand={brand} style={style} u={u} />
        <span style={{ fontSize: 24 * u, fontWeight: 600, color: ink }}>{brand.website}</span>
      </div>

      <div style={{ position: "absolute", left: pad, top: "12%", width: "66%", color: ink }}>
        {text.sub && (
          <div style={{ fontSize: 28 * u, letterSpacing: 5 * u, textTransform: "uppercase", fontWeight: 600 }}>{text.sub}</div>
        )}
        <div style={{ fontSize: fs, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2.5 * u, marginTop: 10 * u }}>
          {rest && <span>{rest} </span>}
          <span style={{ color: style.secondary }}>{last}</span>
        </div>
        {text.tag && <div style={{ fontSize: 31 * u, lineHeight: 1.3, marginTop: 20 * u, maxWidth: "88%", fontWeight: 500 }}>{text.tag}</div>}
      </div>

      {feats.length > 0 && (
        <div
          style={{
            position: "absolute", right: pad, top: "12.5%", width: "26%", paddingLeft: 26 * u,
            borderLeft: `${2 * u}px solid ${ink}55`, display: "flex", flexDirection: "column", gap: 30 * u, color: ink,
          }}
        >
          {feats.map((f, i) => (
            <div key={f} style={{ display: "flex", alignItems: "center", gap: 18 * u }}>
              <div style={{ width: 76 * u, height: 76 * u, borderRadius: 76 * u, border: `${2.5 * u}px solid ${ink}`, display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto", background: "rgba(255,255,255,0.55)" }}>
                <Ico i={i} size={34 * u} color={ink} />
              </div>
              <span style={{ fontSize: 22 * u, lineHeight: 1.2, fontWeight: 600 }}>{f}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ position: "absolute", left: pad, right: pad, bottom: pad * 1.05, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        {text.cta ? (
          <div style={{ display: "flex", alignItems: "center", gap: 18 * u, background: style.primary, color: "#fff", borderRadius: 999, padding: `${12 * u}px ${44 * u}px ${12 * u}px ${12 * u}px`, boxShadow: "0 14px 34px rgba(0,0,0,0.28)" }}>
            <div style={{ width: 62 * u, height: 62 * u, borderRadius: 62 * u, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ArrowRight size={32 * u} color={style.primary} strokeWidth={2.6} />
            </div>
            <span style={{ fontSize: 30 * u, fontWeight: 700 }}>{text.cta}</span>
          </div>
        ) : <span />}
        {brand.tagline && (
          <div style={{ fontFamily: SCRIPT, fontStyle: "italic", color: "#fff", fontSize: 42 * u, lineHeight: 1.15, textAlign: "right", maxWidth: "46%", textShadow: "0 3px 18px rgba(0,0,0,0.45)", transform: "rotate(-4deg)" }}>
            {brand.tagline}
          </div>
        )}
      </div>
      {style.showContact && (
        <div style={{ position: "absolute", left: pad, right: pad, bottom: 26 * u }}>
          <Contact brand={{ ...brand, website: "" }} u={u} color="#fff" size={20} />
        </div>
      )}
    </div>
  );
}

// ─── 2. Where To Next — 3D search bar ───────────────────────────────────────

function SearchBar(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 58 * u;
  const prim = style.primary;
  const top = text.bullets.filter(Boolean).slice(0, 3);
  const bottom = text.bullets.filter(Boolean).slice(3, 6);
  const hs = fitSize(text.headline.length, 640, 0.56, 92, 46) * u;
  return (
    <div
      style={{
        ...rootStyle(w, h, false), display: "flex", flexDirection: "column", padding: `${pad}px ${pad}px 0`,
        background: `linear-gradient(180deg, ${mix(prim, 9)} 0%, ${mix(prim, 34)} 100%)`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Logo brand={brand} style={style} u={u} size={60} />
        <svg width={250 * u} height={130 * u} viewBox="0 0 250 130" fill="none">
          <path d="M8 118 C 70 112, 60 40, 120 52 C 150 58, 135 92, 112 78 C 96 66, 130 10, 232 24" stroke="#fff" strokeWidth="3" strokeDasharray="9 9" strokeLinecap="round" />
          <g transform="translate(212 8) rotate(10) scale(1.5)"><path d="M10.2 3.4 19 9.3l-3.2 1.8 4.2 4-1.9 1-5.5-3-4 3.3-.7-1.9 3-3.8-5.3-.2-1 3-1.9-.5.9-4.4 5.4.6 3.5-2.3z" fill="#fff" /></g>
        </svg>
      </div>

      {top.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 26 * u, marginTop: 4 * u, color: prim }}>
          {top.map((t, i) => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 12 * u }}>
              <div style={{ width: 58 * u, height: 58 * u, borderRadius: 58 * u, border: `${2.5 * u}px solid ${prim}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Ico i={i} size={28 * u} color={prim} />
              </div>
              <span style={{ fontSize: 21 * u, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 * u }}>{t}</span>
              {i < top.length - 1 && <span style={{ marginLeft: 14 * u, width: 2 * u, height: 40 * u, background: `${prim}55` }} />}
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 40 * u, transform: "rotate(-2.5deg)", borderRadius: 44 * u, overflow: "hidden", boxShadow: `0 30px 60px ${prim}55`, background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${36 * u}px ${44 * u}px` }}>
          <Search size={66 * u} color={prim} strokeWidth={2.6} />
          <span style={{ fontSize: hs, fontWeight: 800, color: shade(prim, 28), letterSpacing: -1.5 * u, textAlign: "center", flex: 1 }}>{text.headline}</span>
          <MapPin size={58 * u} color={prim} strokeWidth={2.4} />
        </div>
        <div style={{ background: prim, color: "#fff", padding: `${24 * u}px ${44 * u}px`, display: "flex", alignItems: "center", gap: 18 * u }}>
          <Globe size={40 * u} strokeWidth={1.8} />
          <span style={{ fontSize: 36 * u, fontWeight: 500 }}>{brand.website}</span>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, marginTop: 40 * u, position: "relative", borderRadius: `${60 * u}px ${60 * u}px 0 0`, overflow: "hidden", boxShadow: "0 -10px 40px rgba(0,0,0,0.12)" }}>
        <Photo src={photo} />
        {text.sub && (
          <div style={{ position: "absolute", left: 34 * u, top: 32 * u, background: "rgba(255,255,255,0.92)", borderRadius: 30 * u, padding: `${12 * u}px ${34 * u}px`, fontFamily: SCRIPT, fontStyle: "italic", color: prim, fontSize: 54 * u, transform: "rotate(-3deg)" }}>
            {text.sub}
          </div>
        )}
        {bottom.length > 0 && (
          <div style={{ position: "absolute", left: "50%", bottom: 38 * u, transform: "translateX(-50%)", background: prim, color: "#fff", borderRadius: 999, padding: `${20 * u}px ${42 * u}px`, display: "flex", gap: 34 * u, alignItems: "center", boxShadow: "0 14px 34px rgba(0,0,0,0.3)", whiteSpace: "nowrap" }}>
            {bottom.map((t, i) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 12 * u, fontSize: 28 * u, fontWeight: 600 }}>
                <Ico i={i + 3} size={30 * u} color="#fff" />{t}
                {i < bottom.length - 1 && <span style={{ marginLeft: 12 * u, width: 2 * u, height: 32 * u, background: "rgba(255,255,255,0.45)" }} />}
              </div>
            ))}
          </div>
        )}
      </div>
      {style.showContact && (
        <div style={{ margin: `0 -${pad}px`, background: shade(prim, 70), color: "#fff", padding: `${24 * u}px ${pad}px`, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28 * u, fontWeight: 500 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12 * u }}><Globe size={30 * u} />{brand.website}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 12 * u }}><Phone size={30 * u} />{brand.phone}</span>
        </div>
      )}
    </div>
  );
}

// ─── 3. Window Seat — oval window + offer strip ─────────────────────────────

function WindowSeat(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 70 * u;
  const ov = style.overlay;
  const hs = fitSize(text.headline.length, 780, 0.6, 84, 46) * u;
  const icons = text.bullets.filter(Boolean).slice(0, 3);
  const unitLabel = text.price.includes("%") ? "OFF" : "FROM";
  const radius = "46% / 40%";
  return (
    <div style={{ ...rootStyle(w, h, false), background: "#2a1d14" }}>
      <Fill style={{ inset: -40 * u }}><Photo src={photo} style={{ filter: `blur(${28 * u}px) brightness(0.55) saturate(1.15)` }} /></Fill>
      <Fill style={{ background: `linear-gradient(180deg, rgba(28,14,6,${0.55 * ov}), rgba(28,14,6,${0.12 * ov}) 42%, rgba(28,14,6,${0.78 * ov}))` }} />
      <div style={{ position: "absolute", left: pad, right: pad, top: pad * 0.8 }}><Logo slot brand={brand} style={style} u={u} light size={54} /></div>

      <div style={{ position: "absolute", left: pad, right: pad, top: "12.5%", color: "#fff" }}>
        <div style={{ fontSize: hs, fontWeight: 800, lineHeight: 1.02, textTransform: "uppercase", letterSpacing: -1 * u, maxWidth: "80%" }}>{text.headline}</div>
        {text.sub && <div style={{ fontSize: 46 * u, fontWeight: 700, marginTop: 14 * u }}>{text.sub}</div>}
      </div>

      <div style={{ position: "absolute", left: "50%", top: "33%", transform: "translateX(-50%)", width: "72%", height: "40%" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: radius, padding: 26 * u, background: "linear-gradient(150deg,#f7ecdb,#c9a97f 55%,#8a6a49)", boxShadow: "0 40px 90px rgba(0,0,0,0.55)" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: radius, overflow: "hidden", position: "relative" }}>
            <Photo src={photo} />
            <Fill style={{ boxShadow: `inset 0 0 ${60 * u}px rgba(0,0,0,0.5)`, borderRadius: radius }} />
          </div>
        </div>
      </div>

      {icons.length > 0 && (
        <div style={{ position: "absolute", left: pad, right: pad, bottom: "17%", display: "flex", justifyContent: "center", alignItems: "center", gap: 46 * u, color: "#fff" }}>
          {icons.map((t, i) => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 46 * u }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 * u }}>
                <Ico i={i} size={52 * u} color="#fff" sw={1.6} />
                <span style={{ fontSize: 24 * u, fontWeight: 600 }}>{t}</span>
              </div>
              {i < icons.length - 1 && <span style={{ width: 2 * u, height: 70 * u, background: "rgba(255,255,255,0.4)" }} />}
            </div>
          ))}
        </div>
      )}

      <div style={{ position: "absolute", left: "50%", bottom: pad * 0.75, transform: "translateX(-50%)", width: "86%", display: "flex", borderRadius: 20 * u, overflow: "hidden", border: "2px solid rgba(255,255,255,0.6)", boxShadow: "0 18px 40px rgba(0,0,0,0.4)" }}>
        {text.price && (
          <div style={{ background: style.secondary, color: "#fff", padding: `${18 * u}px ${34 * u}px`, display: "flex", alignItems: "center", gap: 10 * u }}>
            <span style={{ fontSize: 112 * u, fontWeight: 900, lineHeight: 1, letterSpacing: -3 * u }}>{text.price}</span>
            <span style={{ fontSize: 30 * u, fontWeight: 800, lineHeight: 1 }}>{unitLabel}</span>
          </div>
        )}
        <div style={{ flex: 1, background: "rgba(20,14,10,0.92)", color: "#fff", padding: `${18 * u}px ${34 * u}px`, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 44 * u, fontWeight: 800 }}>{text.cta || brand.agencyName}</div>
          {text.tag && <div style={{ fontSize: 24 * u, opacity: 0.85, marginTop: 4 * u }}>{text.tag}</div>}
        </div>
      </div>
    </div>
  );
}

// ─── 4. Postcard — photo inside the photo ───────────────────────────────────

function Framed(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 68 * u;
  const ov = style.overlay;
  const [a, ...b] = text.headline.split(/,\s*/);
  const icons = text.bullets.filter(Boolean).slice(0, 3);
  return (
    <div style={rootStyle(w, h, false)}>
      <Fill><Photo src={photo} /></Fill>
      <Fill style={{ background: `linear-gradient(180deg, rgba(4,30,60,${0.62 * ov}) 0%, rgba(4,30,60,${0.18 * ov}) 34%, rgba(0,0,0,0) 50%, rgba(0,0,0,${0.35 * ov}) 100%)` }} />
      <div style={{ position: "absolute", left: pad, right: pad, top: pad * 0.8 }}><Logo slot brand={brand} style={style} u={u} light size={54} /></div>
      <div style={{ position: "absolute", left: pad, right: pad, top: "13%", color: "#fff", textTransform: "uppercase" }}>
        <div style={{ fontSize: fitSize(a.length, 760, 0.62, 74, 42) * u, fontWeight: 500, lineHeight: 1.05, letterSpacing: 1 * u, maxWidth: "84%" }}>{a}</div>
        {b.length > 0 && (
          <div style={{ fontSize: fitSize(b.join(", ").length, 820, 0.64, 96, 50) * u, fontWeight: 800, lineHeight: 1.0, letterSpacing: -1 * u, marginTop: 6 * u, maxWidth: "90%" }}>
            {b.join(", ")}
          </div>
        )}
        {icons.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 34 * u, marginTop: 38 * u, textTransform: "none" }}>
            {icons.map((t, i) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 14 * u }}>
                <Ico i={i} size={46 * u} color="#fff" sw={1.5} />
                <span style={{ fontSize: 24 * u, fontWeight: 600 }}>{t}</span>
                {i < icons.length - 1 && <span style={{ marginLeft: 18 * u, width: 2 * u, height: 44 * u, background: "rgba(255,255,255,0.5)" }} />}
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ position: "absolute", left: "50%", top: "42%", width: "46%", transform: "translateX(-50%) rotate(-2.5deg)", background: "#f6f3ec", padding: `${20 * u}px ${20 * u}px ${96 * u}px`, boxShadow: "0 30px 70px rgba(0,0,0,0.45)" }}>
        <div style={{ width: "100%", aspectRatio: "1 / 0.96", overflow: "hidden", position: "relative" }}>
          <Photo src={photo} style={{ transform: "scale(1.8)", transformOrigin: "58% 46%" }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 20 * u, textAlign: "center", fontFamily: SCRIPT, fontStyle: "italic", fontSize: 50 * u, color: "#26263a" }}>{text.sub}</div>
      </div>

      <div style={{ position: "absolute", left: pad, right: pad, bottom: pad * 0.7, display: "flex", alignItems: "center", justifyContent: "space-between", color: "#fff", gap: 24 * u }}>
        {text.cta ? <Pill text={text.cta} bg="#fff" color={style.primary} u={u} size={28} /> : <span />}
        {style.showContact && <Contact brand={{ ...brand, email: "" }} u={u} color="#fff" size={22} />}
      </div>
    </div>
  );
}

// ─── 5. Flight Deal — bold headline + split offer strip ─────────────────────

function Ad(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 66 * u;
  const ov = style.overlay;
  const unitLabel = text.price.includes("%") ? "OFF" : "FROM";
  const fs = fitSize(Math.max(...text.headline.split(/\s+/).map((x) => x.length), 6) * 2, 820, 0.7, 104, 50) * u;
  return (
    <div style={rootStyle(w, h, false)}>
      <Fill><Photo src={photo} /></Fill>
      <Fill style={{ background: `linear-gradient(180deg, rgba(0,32,80,${0.6 * ov}) 0%, rgba(0,32,80,${0.15 * ov}) 36%, rgba(0,0,0,0) 52%, rgba(0,0,0,${0.5 * ov}) 100%)` }} />
      <div style={{ position: "absolute", left: pad, right: pad, top: pad * 0.8 }}><Logo slot brand={brand} style={style} u={u} light size={56} /></div>
      <div style={{ position: "absolute", right: pad, top: "13%", width: "70%", textAlign: "right", color: "#fff" }}>
        <div style={{ fontSize: fs, fontWeight: 900, lineHeight: 0.98, textTransform: "uppercase", letterSpacing: 1 * u, textShadow: "0 4px 26px rgba(0,0,0,0.3)" }}>{text.headline}</div>
        {text.sub && <div style={{ fontSize: 36 * u, fontWeight: 600, marginTop: 20 * u }}>{text.sub}</div>}
      </div>
      <div style={{ position: "absolute", left: pad, bottom: pad * 1.25, width: "80%", display: "flex", borderRadius: 18 * u, overflow: "hidden", border: "2px solid rgba(255,255,255,0.55)", boxShadow: "0 18px 40px rgba(0,0,0,0.35)" }}>
        {text.price && (
          <div style={{ background: style.secondary, color: "#fff", padding: `${16 * u}px ${32 * u}px`, display: "flex", alignItems: "center", gap: 10 * u }}>
            <span style={{ fontSize: 118 * u, fontWeight: 900, lineHeight: 1, letterSpacing: -3 * u }}>{text.price}</span>
            <span style={{ fontSize: 30 * u, fontWeight: 800, lineHeight: 1 }}>{unitLabel}</span>
          </div>
        )}
        <div style={{ flex: 1, background: style.primary, color: "#fff", padding: `${16 * u}px ${32 * u}px`, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 44 * u, fontWeight: 800 }}>{text.cta || brand.agencyName}</div>
          {text.tag && <div style={{ fontSize: 24 * u, opacity: 0.88, marginTop: 4 * u }}>{text.tag}</div>}
        </div>
      </div>
      {style.showContact && (
        <div style={{ position: "absolute", left: pad, bottom: 34 * u }}><Contact brand={brand} u={u} color="#fff" size={22} /></div>
      )}
    </div>
  );
}

// ─── 6. Travel More — condensed type + script accent + glass button ─────────

function Bold(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 68 * u;
  const ov = style.overlay;
  const [rest, last] = splitLast(text.headline);
  const longest = Math.max(...rest.split(/\s+/).map((x) => x.length), 4);
  const fs = fitSize(longest, 520, 0.5, 190, 96) * u;
  return (
    <div style={rootStyle(w, h, false)}>
      <Fill><Photo src={photo} /></Fill>
      <Fill style={{ background: `linear-gradient(180deg, rgba(0,20,50,${0.45 * ov}) 0%, rgba(0,20,50,0) 42%, rgba(0,0,0,0) 60%, rgba(0,0,0,${0.5 * ov}) 100%)` }} />
      <div style={{ position: "absolute", left: pad, right: pad, top: pad * 0.8 }}><Logo slot brand={brand} style={style} u={u} light size={54} /></div>
      <div style={{ position: "absolute", left: pad, top: "12%", width: "56%", color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: CONDENSED, fontSize: fs, lineHeight: 0.92, textTransform: "uppercase", letterSpacing: 1 * u }}>{rest}</div>
        <div style={{ fontFamily: SCRIPT, fontStyle: "italic", fontSize: fs * 0.82, lineHeight: 1, color: style.secondary, marginTop: -fs * 0.28, marginLeft: fs * 0.62, transform: "rotate(-6deg)", transformOrigin: "left center" }}>{last}</div>
      </div>
      {text.cta && (
        <div style={{ position: "absolute", left: "50%", bottom: "17%", transform: "translateX(-50%)", width: "42%", textAlign: "center", padding: `${28 * u}px 0`, borderRadius: 22 * u, background: "rgba(255,255,255,0.3)", border: `${2.5 * u}px solid rgba(255,255,255,0.75)`, color: "#fff", fontSize: 34 * u, fontWeight: 600, letterSpacing: 3 * u, textTransform: "uppercase", boxShadow: "0 14px 40px rgba(0,0,0,0.25)" }}>
          {text.cta}
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 38 * u, textAlign: "center", color: "#fff", fontSize: 28 * u, fontWeight: 600, textShadow: "0 2px 14px rgba(0,0,0,0.45)" }}>
        {brand.website}
        {style.showContact && <div style={{ fontSize: 20 * u, fontWeight: 500, opacity: 0.9, marginTop: 8 * u }}>{[brand.phone, brand.email].filter(Boolean).join("   ·   ")}</div>}
      </div>
    </div>
  );
}

// ─── 7. Postcard card — blurred backdrop + white card, photo on top ─────────

function Card(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const ov = style.overlay;
  const ink = shade(style.primary, 30);
  const details = text.bullets.filter(Boolean).slice(0, 2);
  const hs = fitSize(text.headline.length, 740, 0.62, 66, 34) * u;
  return (
    <div style={rootStyle(w, h, true)}>
      <Fill style={{ inset: -50 * u }}><Photo src={photo} style={{ filter: `blur(${24 * u}px) brightness(0.55) saturate(1.1)` }} /></Fill>
      <Fill style={{ background: `rgba(6,12,28,${0.25 * ov})` }} />
      <div style={{ position: "absolute", left: "9%", right: "9%", top: "8%", bottom: "8%", background: "#fff", borderRadius: 64 * u, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 40px 90px rgba(0,0,0,0.45)" }}>
        <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
          <Photo src={photo} />
          {text.sub && (
            <div style={{ position: "absolute", left: 40 * u, top: 30 * u, fontFamily: SERIF, fontSize: fitSize(text.sub.length, 420, 0.7, 92, 44) * u, color: ink, textTransform: "uppercase", letterSpacing: 2 * u, textShadow: "0 0 24px rgba(255,255,255,0.85)" }}>
              {text.sub}
            </div>
          )}
        </div>
        <div style={{ padding: `${34 * u}px ${46 * u}px ${38 * u}px`, color: ink }}>
          <div style={{ fontSize: hs, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5 * u, lineHeight: 1.08 }}>{text.headline}</div>
          {text.tag && <div style={{ fontSize: 34 * u, fontWeight: 700, marginTop: 8 * u, color: "#111" }}>{text.tag}</div>}
          <div style={{ width: 70 * u, height: 3 * u, background: ink, margin: `${20 * u}px 0` }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20 * u }}>
            <div style={{ fontSize: 24 * u, lineHeight: 1.45, color: "#333" }}>
              {details.map((d) => <div key={d}>{d}</div>)}
            </div>
            <Logo brand={brand} style={style} u={u} size={46} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 8. Event card — text on top, photo below ───────────────────────────────

function CardTop(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 52 * u;
  const ov = style.overlay;
  const hs = fitSize(text.headline.length, 520, 0.6, 110, 52) * u;
  const rows: [ReactNode, string][] = [
    [<Globe key="g" size={26 * u} />, brand.website],
    [<Phone key="p" size={26 * u} />, brand.phone],
    [<AtSign key="a" size={26 * u} />, brand.instagram],
  ];
  return (
    <div style={rootStyle(w, h, false)}>
      <Fill style={{ inset: -50 * u }}><Photo src={photo} style={{ filter: `blur(${26 * u}px) brightness(0.8) saturate(1.05)` }} /></Fill>
      <Fill style={{ background: `rgba(30,40,60,${0.25 * ov})` }} />
      <div style={{ position: "absolute", left: "8%", right: "8%", top: "7%", bottom: "7%", background: "#f4f2ef", borderRadius: 66 * u, padding: pad, display: "flex", flexDirection: "column", boxShadow: "0 40px 90px rgba(0,0,0,0.4)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 30 * u }}>
          <div style={{ color: "#17181c", flex: 1, minWidth: 0 }}>
            <Logo brand={brand} style={style} u={u} size={44} />
            <div style={{ fontSize: hs, fontWeight: 800, lineHeight: 0.96, textTransform: "uppercase", letterSpacing: -1.5 * u, marginTop: 26 * u }}>{text.headline}</div>
            <div style={{ width: 150 * u, height: 2 * u, background: "#17181c55", margin: `${22 * u}px 0 ${16 * u}px` }} />
            {text.sub && <div style={{ fontSize: 22 * u, letterSpacing: 3 * u, textTransform: "uppercase", fontWeight: 600 }}>{text.sub}</div>}
            {text.cta && <div style={{ fontSize: 46 * u, fontWeight: 800, textTransform: "uppercase", marginTop: 6 * u, color: style.primary }}>{text.cta}</div>}
            {text.price && <div style={{ fontSize: 110 * u, fontWeight: 800, lineHeight: 1, marginTop: 2 * u }}>{text.price}</div>}
          </div>
          {style.showContact && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 * u, color: "#17181c", fontSize: 22 * u, fontWeight: 600, paddingTop: 8 * u, textAlign: "left" }}>
              {rows.filter((r) => r[1]).map(([icon, t]) => (
                <div key={t} style={{ display: "flex", alignItems: "center", gap: 10 * u }}>{icon}<span>{t}</span></div>
              ))}
            </div>
          )}
        </div>
        <div style={{ flex: 1, minHeight: 0, marginTop: 30 * u, borderRadius: 40 * u, overflow: "hidden", position: "relative" }}>
          <Photo src={photo} />
        </div>
      </div>
    </div>
  );
}

// ─── 9. Aura — editorial giant word over the horizon ────────────────────────

function Aura(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 56 * u;
  const prim = style.primary;
  const split = 0.5; // photo takes the lower half
  const word = text.headline.split(",")[0].trim();
  const fs = fitSize(word.length, w * 0.94, 0.66, 330, 110) * (w / 1080);
  return (
    <div style={{ ...rootStyle(w, h, true), background: `linear-gradient(180deg, ${mix(prim, 6)}, ${mix(prim, 14)})` }}>
      <div style={{ position: "absolute", left: pad, top: pad * 0.8, fontFamily: SANS, color: prim, fontSize: 21 * u, fontWeight: 700, lineHeight: 1.25 }}>
        {brand.agencyName.split(/\s+/).slice(0, 2).map((x) => <div key={x}>{x.toLowerCase()}</div>)}
      </div>
      <div style={{ position: "absolute", right: pad, top: pad * 0.8, fontFamily: SANS, textAlign: "right", color: prim, fontSize: 21 * u, fontWeight: 600 }}>
        {text.sub && <div style={{ background: prim, color: "#fff", padding: `${9 * u}px ${36 * u}px`, fontSize: 21 * u, fontWeight: 700, marginBottom: 14 * u, display: "inline-block" }}>{text.sub}</div>}
        <div style={{ borderTop: `${2 * u}px solid ${prim}`, paddingTop: 10 * u, marginLeft: "auto", width: 150 * u }}>{brand.website}</div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: `${split * 100}%`, textAlign: "center", fontFamily: SERIF, fontSize: fs, lineHeight: 0.74, letterSpacing: -fs * 0.015, textTransform: "uppercase", marginBottom: -fs * 0.04 }}>
        <span style={{ background: `linear-gradient(180deg, ${prim}, ${mix(style.secondary, 100)})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent", paddingBottom: fs * 0.05, display: "inline-block" }}>{word}</span>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${split * 100}%` }}>
        <Photo src={photo} />
        <Fill style={{ background: `linear-gradient(90deg, rgba(0,20,60,${0.55 * style.overlay}), rgba(0,20,60,0) 58%)` }} />
        <div style={{ position: "absolute", left: pad, bottom: 150 * u, width: "34%", color: "#fff", fontFamily: SANS, fontSize: 24 * u, lineHeight: 1.45 }}>
          {text.tag}
        </div>
        {style.showContact && (
          <div style={{ position: "absolute", left: pad, bottom: 46 * u, color: "#fff", fontFamily: SANS, fontSize: 20 * u, fontWeight: 500, display: "flex", alignItems: "center", gap: 10 * u }}>
            <Globe size={26 * u} />{brand.phone || brand.website}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── 10. Quiet Journal — cream, serif + script, photo bottom ────────────────

function Journal(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const [rest, last] = splitLast(text.headline);
  const longest = Math.max(...rest.split(/\s+/).map((x) => x.length), 4);
  const fs = fitSize(longest, 620, 0.62, 128, 72) * u;
  const brown = "#7a4a22";
  const split = 0.5;
  return (
    <div style={{ ...rootStyle(w, h, true), background: "#F6F2DF" }}>
      <div style={{ position: "absolute", left: "11%", top: "10%", width: "74%", color: "#111" }}>
        <div style={{ fontFamily: SERIF, fontSize: fs, lineHeight: 0.92, textTransform: "uppercase", fontWeight: 500, letterSpacing: -1 * u }}>{rest}</div>
        <div style={{ fontFamily: SCRIPT, fontStyle: "italic", fontSize: fs * 0.9, color: style.secondary, lineHeight: 1, marginTop: -fs * 0.12, marginLeft: fs * 0.5 }}>{last}</div>
        {text.sub && <div style={{ fontFamily: SERIF, fontSize: 24 * u, textTransform: "uppercase", letterSpacing: 1.5 * u, color: brown, marginTop: 20 * u, maxWidth: "62%", lineHeight: 1.45 }}>{text.sub}</div>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${split * 100}%` }}><Photo src={photo} /></div>
      <div style={{ position: "absolute", left: "11%", right: "11%", bottom: `calc(${split * 100}% + ${12 * u}px)`, display: "flex", justifyContent: "space-between", fontFamily: SERIF, fontSize: 21 * u, color: brown, letterSpacing: 1 * u }}>
        <span>{brand.agencyName.toUpperCase()}</span><span>{text.tag}</span>
      </div>
      {style.showContact && (
        <div style={{ position: "absolute", left: "11%", right: "11%", bottom: 36 * u, display: "flex", justifyContent: "space-between", color: "#fff", fontSize: 21 * u, fontWeight: 500, textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}>
          <span>{brand.website}</span><span>{brand.phone}</span>
        </div>
      )}
    </div>
  );
}

// ─── 11. Field Notes — paper poster, huge condensed headline ────────────────

const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 1, 2, 3, 1, 4, 2, 1, 1, 3];

function Poster(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 96 * u;
  const ink = shade(style.primary, 55);
  const fs = fitSize(text.headline.length, w * 0.9, 0.46, 330, 120) * (w / 1080);
  return (
    <div style={{ ...rootStyle(w, h, false), background: "#E9E1D3", display: "flex", flexDirection: "column", color: ink }}>
      <Fill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.35), rgba(60,40,10,0.22))", pointerEvents: "none", zIndex: 2 }} />
      <div style={{ height: 80 * u, flex: "0 0 auto" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: `${54 * u}px ${pad}px 0`, fontSize: 22 * u, fontWeight: 700, letterSpacing: 1.5 * u, textTransform: "uppercase" }}>
        <span>{brand.agencyName}</span>
        <span style={{ width: 2 * u, height: 36 * u, background: ink }} />
        <span style={{ fontSize: 40 * u, fontWeight: 800 }}>{text.sub}</span>
        <span style={{ width: 2 * u, height: 36 * u, background: ink }} />
        <span>{text.tag}</span>
      </div>
      <div style={{ fontFamily: CONDENSED, fontSize: fs, lineHeight: 0.98, textTransform: "uppercase", textAlign: "center", color: style.secondary, marginTop: 24 * u, letterSpacing: 1 * u }}>{text.headline}</div>
      {text.bullets[0] && (
        <div style={{ textAlign: "center", fontSize: 21 * u, fontWeight: 600, letterSpacing: 1.2 * u, textTransform: "uppercase", margin: `${10 * u}px auto ${22 * u}px`, maxWidth: "74%", lineHeight: 1.5 }}>{text.bullets[0]}</div>
      )}
      <div style={{ flex: 1, minHeight: 0, margin: `0 ${pad * 0.5}px`, position: "relative" }}>
        <Photo src={photo} style={{ filter: "saturate(0.95) contrast(1.02)" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: `${28 * u}px ${pad}px`, fontSize: 24 * u, fontWeight: 800, letterSpacing: 1 * u, textTransform: "uppercase" }}>
        <span style={{ flex: 1 }}>{text.cta}</span>
        <div style={{ display: "flex", alignItems: "stretch", height: 60 * u }}>
          {BARS.map((b, i) => <span key={i} style={{ width: b * 3.4 * u, marginRight: 3.4 * u, background: i % 2 === 0 ? ink : "transparent", display: "block" }} />)}
        </div>
        <span style={{ flex: 1, textAlign: "right" }}>{brand.website}</span>
      </div>
    </div>
  );
}

// ─── 12. Big Headline — stacked type, chips, arch photo ─────────────────────

function Stack(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = pu(w, h);
  const pad = 60 * u;
  const prim = style.primary;
  const ink = shade(prim, 40);
  const words = text.headline.trim().split(/\s+/);
  let lines: { t: string; big: boolean; accent: boolean }[];
  if (words.length >= 4) lines = [{ t: words[0], big: false, accent: false }, { t: words[1], big: true, accent: false }, { t: words[2], big: true, accent: true }, { t: words.slice(3).join(" "), big: false, accent: false }];
  else if (words.length === 3) lines = [{ t: words[0], big: true, accent: false }, { t: words[1], big: true, accent: true }, { t: words[2], big: false, accent: false }];
  else if (words.length === 2) lines = [{ t: words[0], big: true, accent: false }, { t: words[1], big: true, accent: true }];
  else lines = [{ t: words[0] ?? "", big: true, accent: true }];
  const longest = Math.max(...lines.filter((l) => l.big).map((l) => l.t.length), 5);
  const big = fitSize(longest, 940, 0.58, 200, 90) * u;
  const mid = big * 0.58;
  const small = big * 0.3;
  const chips = text.bullets.filter(Boolean).slice(0, 2);
  const contacts: [ReactNode, string][] = [[<Mail key="m" size={28 * u} color="#fff" />, brand.email], [<Phone key="p" size={28 * u} color="#fff" />, brand.phone]];
  return (
    <div style={{ ...rootStyle(w, h, false), background: `linear-gradient(180deg, ${mix(prim, 8)} 0%, ${mix(prim, 22)} 52%, ${mix(prim, 62)} 100%)`, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: `${pad * 0.7}px ${pad}px 0` }}>
        <Logo brand={brand} style={style} u={u} size={48} />
        <div style={{ display: "flex", alignItems: "center", gap: 10 * u, color: prim, fontSize: 22 * u, fontWeight: 700 }}>
          <span style={{ width: 40 * u, height: 40 * u, borderRadius: 40 * u, background: prim, display: "flex", alignItems: "center", justifyContent: "center" }}><AtSign size={22 * u} color="#fff" /></span>
          {brand.instagram.replace("@", "")}
        </div>
      </div>

      <div style={{ position: "relative", textAlign: "center", marginTop: 26 * u, padding: `0 ${pad}px` }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontSize: l.big ? big : (i === 0 ? small : mid), fontWeight: 900, lineHeight: 0.96, letterSpacing: -3 * u, color: l.accent ? prim : ink }}>{l.t}</div>
        ))}
        {chips[0] && <div style={{ position: "absolute", left: pad * 0.5, top: "30%", background: prim, color: "#fff", fontSize: 34 * u, fontWeight: 700, padding: `${12 * u}px ${30 * u}px`, borderRadius: 14 * u, transform: "rotate(-6deg)", boxShadow: `0 14px 30px ${prim}66` }}>{chips[0]}</div>}
        {chips[1] && <div style={{ position: "absolute", right: pad * 0.5, top: "62%", background: "#fff", color: prim, fontSize: 34 * u, fontWeight: 700, padding: `${12 * u}px ${30 * u}px`, borderRadius: 14 * u, transform: "rotate(5deg)", boxShadow: "0 14px 30px rgba(20,30,90,0.2)" }}>{chips[1]}</div>}
        {text.sub && <div style={{ fontSize: 27 * u, color: ink, margin: `${20 * u}px auto 0`, maxWidth: "66%", lineHeight: 1.4, fontWeight: 500 }}>{text.sub}</div>}
      </div>

      <div style={{ flex: 1, minHeight: 0, position: "relative", margin: `${26 * u}px ${pad}px 0` }}>
        <div style={{ position: "absolute", left: "10%", right: "10%", top: 0, bottom: 0, borderRadius: `${w * 0.28}px ${w * 0.28}px ${40 * u}px ${40 * u}px`, overflow: "hidden", boxShadow: `0 30px 70px ${prim}66`, border: `${8 * u}px solid #fff` }}>
          <Photo src={photo} />
        </div>
        <div style={{ position: "absolute", left: 0, top: "12%", width: 112 * u, height: 112 * u, borderRadius: 30 * u, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 40px rgba(20,30,90,0.25)", transform: "rotate(-8deg)" }}><MapPin size={54 * u} color={prim} /></div>
        <div style={{ position: "absolute", right: 0, top: "40%", width: 112 * u, height: 112 * u, borderRadius: 30 * u, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 40px rgba(20,30,90,0.25)", transform: "rotate(8deg)" }}><Heart size={54 * u} color={prim} /></div>
        {text.cta && (
          <div style={{ position: "absolute", left: "50%", bottom: 30 * u, transform: "translateX(-50%)", background: `linear-gradient(90deg, ${prim}, ${shade(prim, 70)})`, color: "#fff", borderRadius: 999, padding: `${24 * u}px ${72 * u}px`, display: "flex", alignItems: "center", gap: 16 * u, fontSize: 40 * u, fontWeight: 700, boxShadow: "0 18px 40px rgba(0,0,40,0.35)", whiteSpace: "nowrap", border: "2px solid rgba(255,255,255,0.6)" }}>
            <MousePointerClick size={42 * u} />{text.cta}
          </div>
        )}
      </div>
      {style.showContact && (
        <div style={{ display: "flex", gap: 26 * u, padding: `${24 * u}px ${pad}px ${34 * u}px`, justifyContent: "center", flexWrap: "wrap" }}>
          {contacts.filter((c) => c[1]).map(([icon, t]) => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 12 * u, color: ink, fontSize: 26 * u, fontWeight: 600 }}>
              <span style={{ width: 52 * u, height: 52 * u, borderRadius: 14 * u, background: prim, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</span>{t}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


// ─── 13. Event card — exact replica of the reference poster ─────────────────

function QrCode({ data, size, color }: { data: string; size: number; color: string }) {
  const q = qrcode(0, "M");
  q.addData(data || " ");
  q.make();
  const n = q.getModuleCount();
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges">
      <path d={d} fill={color} />
    </svg>
  );
}

const BIRDS_A: [number, number, number][] = [[6, 14, 1], [20, 19, 1.1], [32, 24, 0.9], [43, 31, 1], [52, 36, 0.85], [64, 28, 0.8]];
const BIRDS_B: [number, number, number][] = [[4, 8, 0.9], [18, 3, 1], [30, 12, 0.9], [44, 16, 0.85], [52, 6, 0.8]];

function Bird({ x, y, k, color }: { x: number; y: number; k: number; color: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${k})`}
      d="M0 3 C2 -1 5 0 6.5 3 C8 0 11 -1 13 3 C10.5 1.6 8 2.6 6.5 5.2 C5 2.6 2.5 1.6 0 3Z"
      fill={color}
    />
  );
}


/** Rough text width in px for `fs` 1 (deterministic, so server and client render the same). */
function estWidth(t: string, weight: number, mono = false) {
  if (mono) return t.length * 0.6;
  const letters = t.replace(/[^A-Za-z]/g, "");
  const upper = letters.length ? letters.replace(/[^A-Z]/g, "").length / letters.length : 0;
  const base = weight >= 600 ? (upper > 0.6 ? 0.7 : 0.58) : upper > 0.6 ? 0.64 : 0.52;
  const wide = (t.match(/[WM@]/g) ?? []).length;
  return (t.length + wide * 0.35) * base;
}
/** Largest font size (≤ base) that keeps `t` inside `budget`, never below `min`. */
const fitFs = (t: string, base: number, budget: number, weight: number, min: number, mono = false) =>
  Math.max(min, Math.min(base, budget / Math.max(estWidth(t, weight, mono), 0.1)));

function EventCard(p: CreativeProps) {
  const { w, h, photo, text, style } = p;
  const f = text.fields;
  const on = (k: string) => !!f[k]?.trim();
  const s = Math.min(w / 736, h / 910);
  const cw = 576 * s;
  const ch = 740 * s;
  const ink = "#1a1a1a";
  const ov = style.overlay;
  // y = cap-top inside the card (reference px) → box top for line-height 1
  const at = (cap: number, fs: number) => (cap - 0.13 * fs) * s;
  const row = (cap: number, base: number, weight: number, t: string, budget: number, min: number, extra?: CSSProperties): CSSProperties => {
    const fs = fitFs(t, base, budget, weight, min);
    return { position: "absolute", left: 72 * s, top: at(cap, fs), fontSize: fs * s, fontWeight: weight, lineHeight: 1, whiteSpace: "nowrap", color: ink, ...extra };
  };
  const site = (f.website ?? "").replace(/^https?:\/\//i, "").replace(/\/$/, "");
  return (
    <div style={{ ...rootStyle(w, h, false), background: "#6b7380" }}>
      <Fill style={{ inset: -40 * s }}>
        <Photo src={photo} style={{ filter: `blur(${16 * s}px) brightness(${0.95 - 0.1 * ov}) saturate(0.9)` }} />
      </Fill>
      <Fill style={{ background: "linear-gradient(180deg, rgba(40,50,70,0.18), rgba(0,0,0,0.22))" }} />

      <div style={{ position: "absolute", left: (w - cw) / 2, top: (h - ch) / 2, width: cw, height: ch, background: "#f3f1f0", borderRadius: 36 * s, boxShadow: `0 ${24 * s}px ${60 * s}px rgba(0,0,0,0.28)`, overflow: "hidden", fontFamily: SANS }}>
        {on("handle") && (
          <div style={{ position: "absolute", left: 97 * s, top: 86 * s, display: "flex", alignItems: "center", gap: 5 * s, fontSize: fitFs(f.handle ?? "", 11, 270, 400, 7, true) * s, color: ink, fontFamily: "'Courier New', ui-monospace, monospace", letterSpacing: 0.2 * s, whiteSpace: "nowrap" }}>
            <svg width={12 * s} height={12 * s} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth="2.4"><rect x="3" y="3" width="18" height="18" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.2" fill={ink} stroke="none" /></svg>
            {f.handle}
          </div>
        )}

        {on("title1") && <div style={row(140, 62, 700, f.title1, 436, 26, { letterSpacing: -1.2 * s })}>{f.title1}</div>}
        {on("title2") && <div style={row(190, 37, 400, f.title2, 436, 18, { letterSpacing: -0.3 * s })}>{f.title2}</div>}
        {on("title3") && <div style={row(228, 24, 400, f.title3, 436, 14)}>{f.title3}</div>}
        {on("title4") && <div style={row(249, 29, 700, f.title4, 436, 16, { letterSpacing: -0.2 * s })}>{f.title4}</div>}
        <div style={{ position: "absolute", left: 72 * s, top: 279 * s, width: 151 * s, height: Math.max(1, s), background: "rgba(0,0,0,0.28)" }} />
        {on("label") && <div style={row(296, 15, 400, f.label, 330, 9, { letterSpacing: 0.4 * s })}>{f.label}</div>}
        {on("strong") && <div style={row(314, 27, 700, f.strong, 330, 14, { letterSpacing: -0.2 * s })}>{f.strong}</div>}
        {on("label2") && <div style={row(343, 15, 400, f.label2, 330, 9, { letterSpacing: 0.4 * s })}>{f.label2}</div>}
        {on("number") && <div style={row(361, 33, 700, f.number, 200, 16)}>{f.number}</div>}

        {on("birds") && (
          <>
            <svg style={{ position: "absolute", left: 190 * s, top: 212 * s }} width={72 * s} height={44 * s} viewBox="0 0 72 44">
              {BIRDS_A.map(([x, y, k], i) => <Bird key={i} x={x} y={y} k={k} color={ink} />)}
            </svg>
            <svg style={{ position: "absolute", left: 416 * s, top: 204 * s }} width={64 * s} height={28 * s} viewBox="0 0 64 28">
              {BIRDS_B.map(([x, y, k], i) => <Bird key={i} x={x} y={y} k={k} color={ink} />)}
            </svg>
          </>
        )}

        {on("qr") && (
          <div style={{ position: "absolute", left: 399 * s, top: 63 * s, width: 38 * s, height: 38 * s }}>
            <QrCode data={/^https?:\/\//i.test(f.website ?? "") ? f.website : `https://${site || "example.com"}`} size={38 * s} color={ink} />
          </div>
        )}
        {(on("visit") || on("website")) && (() => {
          const left = on("qr") ? 442 : 399;
          const budget = 540 - left;
          const fsV = fitFs(f.visit ?? "", 12, budget, 700, 7.5);
          const fsW = fitFs(site, 12, budget, 500, 7.5);
          return (
            <div style={{ position: "absolute", left: left * s, top: 76 * s, lineHeight: `${13 * s}px`, color: ink, whiteSpace: "nowrap" }}>
              {on("visit") && <div style={{ fontWeight: 700, fontSize: fsV * s }}>{f.visit}</div>}
              {on("website") && <div style={{ fontWeight: 500, fontSize: fsW * s }}>{site}</div>}
            </div>
          );
        })()}
        {(on("phone1") || on("phone2")) && (
          <>
            <div style={{ position: "absolute", left: 399.5 * s, top: 118.5 * s, width: 17 * s, height: 17 * s, borderRadius: 17 * s, background: ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Phone size={10 * s} color="#fff" strokeWidth={2.6} />
            </div>
            <div style={{ position: "absolute", left: 421 * s, top: 112.5 * s, fontSize: fitFs([f.phone1 ?? "", f.phone2 ?? ""].sort((a, b) => b.length - a.length)[0], 12, 119, 700, 8) * s, lineHeight: `${13 * s}px`, fontWeight: 700, color: ink, whiteSpace: "nowrap" }}>
              {on("phone1") && <div>{f.phone1}</div>}
              {on("phone2") && <div>{f.phone2}</div>}
            </div>
          </>
        )}

        <div style={{ position: "absolute", left: 35 * s, top: 438 * s, width: 506 * s, height: 270 * s, borderRadius: 28 * s, overflow: "hidden" }}>
          <Photo src={photo} />
        </div>
      </div>

      {on("watermark") && (
        <div style={{ position: "absolute", right: 8 * s, top: 224 * s, writingMode: "vertical-rl", fontSize: 9 * s, letterSpacing: 0.6 * s, color: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", gap: 6 * s }}>
          {f.watermark}<span style={{ display: "block", width: Math.max(1, s), height: 22 * s, background: "rgba(255,255,255,0.6)" }} />
        </div>
      )}
    </div>
  );
}

// ─── Flyer (A4, print) ──────────────────────────────────────────────────────

function Flyer(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = Math.sqrt(w * h) / 1080;
  const pad = 70 * u;
  return (
    <div style={{ ...rootStyle(w, h, false), display: "flex", flexDirection: "column", background: "#fff" }}>
      <div style={{ flex: "0 0 44%", position: "relative" }}>
        <Fill><Photo src={photo} /></Fill>
        <Fill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0) 45%)" }} />
        <div style={{ position: "absolute", left: pad, right: pad, top: pad * 0.7 }}><Logo slot brand={brand} style={style} u={u} light /></div>
        {text.price && (
          <div style={{ position: "absolute", right: pad, bottom: -50 * u, background: style.primary, color: "#fff", padding: `${22 * u}px ${44 * u}px`, borderRadius: 18 * u, boxShadow: "0 16px 40px rgba(0,0,0,0.25)", textAlign: "center" }}>
            <div style={{ fontSize: 20 * u, letterSpacing: 5 * u, fontWeight: 700, opacity: 0.85 }}>FROM</div>
            <div style={{ fontSize: 76 * u, fontWeight: 800, lineHeight: 1 }}>{text.price}</div>
          </div>
        )}
      </div>
      <div style={{ flex: 1, padding: `${70 * u}px ${pad}px ${30 * u}px`, color: "#0f172a" }}>
        {text.sub && <div style={{ fontSize: 24 * u, letterSpacing: 7 * u, textTransform: "uppercase", color: style.primary, fontWeight: 700 }}>{text.sub}</div>}
        <div style={{ fontSize: fitSize(text.headline.length, 1000, 0.52, 92, 54) * u, fontWeight: 800, lineHeight: 1.04, marginTop: 14 * u, letterSpacing: -1.5 * u }}>{text.headline}</div>
        <ul style={{ listStyle: "none", padding: 0, margin: `${36 * u}px 0 0`, display: "grid", gap: 18 * u }}>
          {text.bullets.filter(Boolean).slice(0, 6).map((b) => (
            <li key={b} style={{ display: "flex", alignItems: "center", gap: 18 * u, fontSize: 32 * u, fontWeight: 500 }}>
              <span style={{ width: 16 * u, height: 16 * u, borderRadius: 16 * u, background: style.secondary, flex: "0 0 auto" }} />
              {b}
            </li>
          ))}
        </ul>
        <div style={{ marginTop: 44 * u }}><Pill text={text.cta} bg={style.primary} color="#fff" u={u} size={32} /></div>
      </div>
      {style.showContact && (
        <div style={{ background: style.primary, color: "#fff", padding: `${30 * u}px ${pad}px`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 700, fontSize: 30 * u }}>{brand.agencyName}</span>
          <Contact brand={brand} u={u} color="#fff" size={22} />
        </div>
      )}
    </div>
  );
}

// ─── Wide (Facebook / LinkedIn / email) ─────────────────────────────────────

function Wide(p: CreativeProps) {
  const { w, h, photo, brand, text, style } = p;
  const u = Math.min(w / 1200, h / 630);
  const compact = h < w * 0.4;
  const pad = 56 * u;
  const ov = style.overlay;
  const hs = fitSize(text.headline.length, 640, 0.52, 84, 40) * u;
  return (
    <div style={rootStyle(w, h, false)}>
      <Fill><Photo src={photo} /></Fill>
      <Fill style={{ background: `linear-gradient(90deg, rgba(6,12,28,${0.88 * ov}) 0%, rgba(6,12,28,${0.6 * ov}) 44%, rgba(6,12,28,0) 80%)` }} />
      <div style={{ position: "absolute", left: pad, top: pad * 0.8, bottom: pad * 0.8, width: "58%", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#fff" }}>
        <Logo brand={brand} style={style} u={u} light size={compact ? 40 : 50} />
        <div>
          {text.sub && !compact && <div style={{ fontSize: 22 * u, letterSpacing: 5 * u, textTransform: "uppercase", fontWeight: 700, color: style.secondary, marginBottom: 12 * u }}>{text.sub}</div>}
          <div style={{ fontSize: hs, fontWeight: 800, lineHeight: 1.04, letterSpacing: -1.5 * u }}>{text.headline}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 28 * u }}>
          <Pill text={text.cta} bg={style.primary} color="#fff" u={u} size={compact ? 22 : 26} />
          {style.showContact && !compact && <Contact brand={{ ...brand, email: "" }} u={u} color="#fff" size={20} />}
        </div>
      </div>
      {text.price && !compact && (
        <div style={{ position: "absolute", right: pad, top: pad, width: 190 * u, height: 190 * u, borderRadius: "50%", background: `linear-gradient(135deg, ${style.secondary}, ${style.primary})`, color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: `${5 * u}px solid rgba(255,255,255,0.9)`, boxShadow: "0 14px 40px rgba(0,0,0,0.4)", transform: "rotate(-8deg)" }}>
          <div style={{ fontSize: 18 * u, letterSpacing: 4 * u, fontWeight: 700 }}>FROM</div>
          <div style={{ fontSize: 56 * u, fontWeight: 800, lineHeight: 1 }}>{text.price}</div>
        </div>
      )}
    </div>
  );
}

// ─── Poster designs (A4 reference artboard 1414 × 2000) ─────────────────────

const SAMPLE_PICS = ["wicker", "iceland", "dubai", "positano", "bali", "santorini"].map((n) => `/images/samples/${n}.jpg`);

/** Draws a 1414×2000 artboard scaled to fit, centred. Background layers can bleed past it. */
function Artboard({ w, h, bg, back, children }: { w: number; h: number; bg: string; back?: ReactNode; children: ReactNode }) {
  const s = Math.min(w / 1414, h / 2000);
  return (
    <div style={{ ...rootStyle(w, h, false), background: bg }}>
      {back}
      <div style={{ position: "absolute", left: (w - 1414 * s) / 2, top: (h - 2000 * s) / 2, width: 1414, height: 2000, transform: `scale(${s})`, transformOrigin: "top left" }}>
        {children}
      </div>
    </div>
  );
}

const on = (f: Record<string, string>, k: string) => !!f[k]?.trim();

/** Absolutely positioned single line, fitted to a width budget. `cap` is the top of the capitals. */
function Line({
  t, x, cap, base, budget, weight = 400, min = 12, color = "#fff", align = "left", family = "inherit", extra, asc = 0.2,
}: {
  t: string; x: number; cap: number; base: number; budget: number; weight?: number; min?: number; color?: string;
  align?: "left" | "center" | "right"; family?: string; extra?: CSSProperties; asc?: number;
}) {
  const fs = fitFs(t, base, budget, weight, min);
  const left = align === "left" ? x : align === "center" ? x - budget / 2 : x - budget;
  return (
    <div style={{ position: "absolute", left, top: cap - asc * fs, width: budget, textAlign: align, fontSize: fs, fontWeight: weight, lineHeight: 1, whiteSpace: "nowrap", color, fontFamily: family, ...extra }}>
      {t}
    </div>
  );
}

// 14. Journey — full-bleed magazine cover
function Journey(p: CreativeProps) {
  const { w, h, photo, text, style } = p;
  const f = text.fields;
  const ov = style.overlay;
  const sh = "0 2px 18px rgba(0,0,0,0.25)";
  const tags = [f.tag1, f.tag2, f.tag3].filter((x) => x?.trim());
  return (
    <Artboard w={w} h={h} bg="#2d6fa8" back={
      <>
        <Fill><Photo src={photo} /></Fill>
        <Fill style={{ background: `linear-gradient(180deg, rgba(20,70,120,${0.28 * ov}) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 62%, rgba(10,12,6,${0.62 * ov}) 100%)` }} />
      </>
    }>
      {on(f, "date") && <Line t={f.date} x={142} cap={200} base={40} budget={520} weight={300} extra={{ textShadow: sh, letterSpacing: 1 }} />}
      {on(f, "issue") && <Line t={f.issue} x={1272} cap={200} base={40} budget={420} weight={300} align="right" extra={{ textShadow: sh, letterSpacing: 1 }} />}
      {on(f, "title") && <Line t={f.title} x={707} cap={292} base={232} budget={1090} weight={400} min={90} align="center" family={style.serif ? SERIF : SANS} asc={0.22} extra={{ letterSpacing: 2, textShadow: sh }} />}
      {tags.length > 0 && (
        <div style={{ position: "absolute", left: 0, width: 1414, top: 494, display: "flex", justifyContent: "center", alignItems: "center", gap: 62, fontSize: 44, fontWeight: 600, color: "#fff", textShadow: sh, whiteSpace: "nowrap" }}>
          {tags.map((t, i) => (
            <span key={i} style={{ display: "flex", alignItems: "center", gap: 62 }}>
              {i > 0 && <span style={{ fontWeight: 400, opacity: 0.95 }}>|</span>}
              {t}
            </span>
          ))}
        </div>
      )}
      {on(f, "headline") && <Line t={f.headline} x={707} cap={1655} base={104} budget={1120} weight={400} min={50} align="center" family={style.serif ? SERIF : SANS} asc={0.22} extra={{ textShadow: sh }} />}
      {on(f, "body") && (
        <div style={{ position: "absolute", left: 177, width: 1060, top: 1762, textAlign: "center", color: "#fff", fontSize: 26, lineHeight: 1.24, fontWeight: 400, textShadow: sh }}>{f.body}</div>
      )}
    </Artboard>
  );
}

// 15. Salford — framed photo magazine layout
function Salford(p: CreativeProps) {
  const { w, h, photo, text, style } = p;
  const f = text.fields;
  const green = style.primary;
  const ov = style.overlay;
  const heads = [f.h1, f.h2, f.h3, f.h4].filter((x) => x?.trim());
  const name = [f.name1, f.name2].filter((x) => x?.trim());
  return (
    <Artboard w={w} h={h} bg={green}>
      <div style={{ position: "absolute", left: 55, top: 60, width: 1303, height: 1473, overflow: "hidden" }}>
        <Photo src={photo} />
        <Fill style={{ background: `linear-gradient(90deg, rgba(0,0,0,${0.5 * ov}) 0%, rgba(0,0,0,0) 62%), linear-gradient(0deg, rgba(0,0,0,${0.55 * ov}) 0%, rgba(0,0,0,0) 45%)` }} />
      </div>
      {(on(f, "credit1") || on(f, "credit2")) && (
        <div style={{ position: "absolute", right: 1414 - 1330, top: 88, textAlign: "right", color: shade(green, 95), fontWeight: 800, fontSize: 41, lineHeight: "46px", letterSpacing: -1.5, whiteSpace: "nowrap", textShadow: "0 0 24px rgba(255,255,255,0.35)" }}>
          {on(f, "credit1") && <div>{f.credit1}</div>}
          {on(f, "credit2") && <div>{f.credit2}</div>}
        </div>
      )}
      {heads.length > 0 && (
        <div style={{ position: "absolute", left: 92, top: 840, color: "#fff", fontWeight: 800, fontSize: fitFs(heads.reduce((a, b) => (b.length > a.length ? b : a), ""), 104, 540, 800, 56), lineHeight: 0.9, letterSpacing: -2, whiteSpace: "nowrap" }}>
          {heads.map((t, i) => <div key={i}>{t}</div>)}
        </div>
      )}
      {on(f, "body1") && <div style={{ position: "absolute", left: 89, top: 1262, width: 580, color: "#fff", fontSize: 27, lineHeight: 1.38 }}>{f.body1}</div>}
      {name.length > 0 && (
        <div style={{ position: "absolute", left: 97, top: 1590, color: "#fff", fontWeight: 900, fontSize: fitFs(name.reduce((a, b) => (b.length > a.length ? b : a), ""), 250, 470, 800, 90), lineHeight: 0.86, letterSpacing: 4, whiteSpace: "nowrap" }}>
          {name.map((t, i) => <div key={i}>{t}</div>)}
        </div>
      )}
      <div style={{ position: "absolute", left: 653, top: 1597, width: 3, height: 358, background: "#fff" }} />
      {on(f, "mag") && <Line t={f.mag} x={732} cap={1630} base={106} budget={620} weight={800} min={44} extra={{ letterSpacing: 5 }} asc={0.16} />}
      {on(f, "body2") && <div style={{ position: "absolute", left: 729, top: 1750, width: 640, color: "#fff", fontSize: 29, lineHeight: 1.3 }}>{f.body2}</div>}
    </Artboard>
  );
}

function Blossom({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.62} cy={Math.sin((a * Math.PI) / 180) * r * 0.62} r={r * 0.55} fill="#e23a45" stroke="#b81f2d" strokeWidth={r * 0.05} />
      ))}
      <circle r={r * 0.28} fill="#7a1420" />
    </g>
  );
}

const LEAF = "M0-11 3-4 10-6 6 0 11 4 3 4 0 11-3 4-11 4-6 0-10-6-3-4Z";
const LEAVES: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 70; i++) {
    const t = rnd();
    const x = 200 + rnd() * 500 - t * 120;
    const y = 120 + rnd() * 300 * (1 - x / 1100);
    out.push([x, y, 0.9 + rnd() * 1.3, rnd() * 360]);
  }
  return out;
})();

// 16. Notes — editorial collage with red accents
function Notes(p: CreativeProps) {
  const { w, h, photo, text, style } = p;
  const f = text.fields;
  const red = style.primary;
  const ink = "#2a2a30";
  const small = [
    { x: 141, w: 287, src: SAMPLE_PICS[3] },
    { x: 481, w: 492, src: SAMPLE_PICS[0] },
    { x: 1027, w: 245, src: SAMPLE_PICS[4] },
  ];
  return (
    <Artboard w={w} h={h} bg="#ececec">
      <div style={{ position: "absolute", left: 141, top: 98, width: 1131, height: 714, overflow: "hidden" }}>
        <Photo src={photo} />
      </div>
      {on(f, "gallery") && small.map((s) => (
        <div key={s.x} style={{ position: "absolute", left: s.x, top: 865, width: s.w, height: 328, overflow: "hidden" }}>
          <Photo src={s.src} />
        </div>
      ))}
      {on(f, "decor") && (
        <svg width={1414} height={700} viewBox="0 0 1414 700" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M0 270 C60 210 130 140 250 0" stroke="#5a3a26" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M20 470 C20 400 60 360 140 330" stroke="#5a3a26" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M1414 270 C1360 330 1310 400 1270 550" stroke="#5a3a26" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M1400 0 C1390 60 1340 120 1280 150" stroke="#5a3a26" strokeWidth={7} fill="none" strokeLinecap="round" />
          <Blossom x={80} y={90} r={46} rot={10} /><Blossom x={310} y={20} r={40} /><Blossom x={75} y={420} r={52} rot={30} /><Blossom x={150} y={340} r={30} />
          <Blossom x={1360} y={235} r={46} /><Blossom x={1310} y={480} r={44} rot={20} /><Blossom x={1380} y={150} r={30} /><Blossom x={1290} y={130} r={26} />
          {LEAVES.map(([x, y, k, r], i) => <path key={i} d={LEAF} transform={`translate(${x} ${y}) scale(${k * 1.8}) rotate(${r})`} fill={i % 3 ? "#e7242c" : "#f2505a"} />)}
        </svg>
      )}
      {on(f, "title1") && <Line t={f.title1} x={143} cap={1287} base={158} budget={1130} weight={800} min={70} color={ink} extra={{ letterSpacing: -4 }} asc={0.17} />}
      {on(f, "title2") && <Line t={f.title2} x={147} cap={1443} base={158} budget={1000} weight={300} min={70} color={ink} asc={0.17} />}
      {on(f, "tagline") && (
        <div style={{ position: "absolute", left: 141, top: 1596, width: 1171, height: 115, borderRadius: 30, background: `linear-gradient(90deg, ${shade(red, 80)}, ${red} 55%, ${mix(red, 80)})`, display: "flex", alignItems: "center", paddingLeft: 46, boxSizing: "border-box" }}>
          <span style={{ color: "#fff", fontSize: fitFs(f.tagline, 62, 860, 400, 30), whiteSpace: "nowrap", position: "relative", zIndex: 2 }}>{f.tagline}</span>
        </div>
      )}
      {on(f, "owner") && (
        <>
          <div style={{ position: "absolute", left: 141, top: 1772, width: 43, height: 43, borderRadius: 10, background: `linear-gradient(135deg, ${red}, ${shade(red, 60)})` }} />
          <Line t={f.owner} x={205} cap={1780} base={50} budget={720} weight={400} color="#333" asc={0.16} />
          <div style={{ position: "absolute", left: 141, top: 1844, width: 631, height: 8, background: red }} />
        </>
      )}
    </Artboard>
  );
}

// 17. Japan Travel — big type promo with stamp postcards
function JapanPromo(p: CreativeProps) {
  const { w, h, photo, text, style } = p;
  const f = text.fields;
  const red = style.secondary;
  const maroon = shade(style.primary, 70);
  const ov = style.overlay;
  const stamps = [
    { x: 141, k: "place1", src: SAMPLE_PICS[0] },
    { x: 434, k: "place2", src: SAMPLE_PICS[5] },
    { x: 727, k: "place3", src: SAMPLE_PICS[2] },
    { x: 1019, k: "place4", src: SAMPLE_PICS[3] },
  ];
  const feats = [
    { k: "feat1", x: 147, I: Plane, w: 290 }, { k: "feat2", x: 478, I: Hotel, w: 400 }, { k: "feat3", x: 925, I: MapPin, w: 340 },
  ];
  return (
    <Artboard w={w} h={h} bg="#0b1a10" back={
      <>
        <Fill style={{ bottom: "auto", height: "100%" }}><Photo src={photo} /></Fill>
        <Fill style={{ background: `linear-gradient(180deg, rgba(235,244,250,${0.3 * ov}) 0%, rgba(235,244,250,0) 40%, rgba(8,24,14,0) 70%, rgba(8,26,15,${0.92 * ov}) 92%, #0b1a10 100%)` }} />
      </>
    }>
      {on(f, "agency") && <Line t={f.agency} x={740} cap={148} base={36} budget={640} weight={800} min={18} align="center" color={maroon} asc={0.18} />}
      {on(f, "title") && <Line t={f.title} x={160} cap={212} base={410} budget={1110} weight={800} min={150} color={maroon} extra={{ letterSpacing: -10 }} asc={0.17} />}
      {on(f, "script") && (
        <div style={{ position: "absolute", left: 150, top: 575, fontFamily: SCRIPT, fontStyle: "italic", fontSize: fitFs(f.script, 300, 760, 400, 120), lineHeight: 1, color: red, transform: "rotate(-4deg)", transformOrigin: "left center", whiteSpace: "nowrap", fontWeight: 700 }}>{f.script}</div>
      )}
      {(on(f, "price") || on(f, "per")) && (
        <div style={{ position: "absolute", left: 141, top: 898, width: 444, height: 156, background: `linear-gradient(90deg, ${red} 0%, ${red} 66%, transparent 100%)`, color: "#fff" }}>
          {on(f, "price") && <div style={{ position: "absolute", left: 33, top: 22, fontSize: fitFs(f.price, 86, 330, 800, 44), fontWeight: 800, lineHeight: 1 }}>{f.price}</div>}
          {on(f, "per") && <div style={{ position: "absolute", left: 40, top: 104, fontSize: 34, lineHeight: 1, fontWeight: 400 }}>{f.per}</div>}
        </div>
      )}
      {on(f, "stamps") && stamps.map((s) => (
        <div key={s.x} style={{ position: "absolute", left: s.x, top: 1220, width: 254, height: 346, background: "#fff1c4", borderRadius: 22, boxShadow: "0 8px 24px rgba(0,0,0,0.25)", padding: 15, boxSizing: "border-box" }}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", borderRadius: 4 }}>
            <Photo src={s.src} />
            <Fill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.5), rgba(0,0,0,0) 40%)" }} />
            {on(f, s.k) && (
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, color: "#fff" }}>
                <MapPin size={42} color="#fff" fill="#ef3b3b" strokeWidth={1.5} />
                <span style={{ fontSize: fitFs(f[s.k], 31, 215, 400, 16), whiteSpace: "nowrap", textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>{f[s.k]}</span>
              </div>
            )}
          </div>
        </div>
      ))}
      {feats.map(({ k, x, I, w: bw }) => on(f, k) && (
        <div key={k} style={{ position: "absolute", left: x, top: 1618, width: bw, display: "flex", alignItems: "center", gap: 18, color: "#fff" }}>
          <I size={78} color="#fff" strokeWidth={1.8} style={{ flex: "0 0 auto" }} />
          <span style={{ fontSize: 36, lineHeight: 1.06 }}>{f[k]}</span>
        </div>
      ))}
      {style.showContact && (
        <>
          {on(f, "phone") && (
            <div style={{ position: "absolute", left: 141, top: 1815, fontSize: fitFs(f.phone, 30, 560, 400, 16), color: "#fff", whiteSpace: "nowrap" }}>
              <b>{f.phoneLabel ?? "Contact us:"}</b> {f.phone}
            </div>
          )}
          {on(f, "site") && <Line t={f.site} x={1272} cap={1827} base={32} budget={520} weight={400} align="right" min={16} asc={0.16} />}
        </>
      )}
    </Artboard>
  );
}

const ARCHETYPES: Record<Archetype, (p: CreativeProps) => ReactNode> = {
  packbags: PackBags, search: SearchBar, window: WindowSeat, framed: Framed, ad: Ad, bold: Bold,
  card: Card, cardtop: CardTop, aura: Aura, journal: Journal, poster: Poster, stack: Stack,
  event: EventCard, flyer: Flyer, wide: Wide,
  journey: Journey, salford: Salford, notes: Notes, japan: JapanPromo,
};

/** Layouts that have no logo slot of their own get a small badge so the brand always shows. */
const LOGO_OVERLAY: Archetype[] = ["aura", "journal", "poster", "event", "journey", "salford", "notes", "japan"];

/** Clear areas (fractions of the canvas) kept free of other content, one per layout. */
type Zone = { x: number; y: number; w: number; h: number };
const DEFAULT_ZONE: Zone = { x: 0.05, y: 0.02, w: 0.9, h: 0.075 };
// Each layout keeps this rectangle empty (see the layouts); the logo only ever lives inside it.
const LOGO_ZONES: Partial<Record<Archetype, Zone>> = {
  aura: { x: 0.05, y: 0.13, w: 0.9, h: 0.11 },      // band between the top row and the big word
  journal: { x: 0.11, y: 0.012, w: 0.78, h: 0.075 }, // headline block starts lower
  poster: { x: 0.06, y: 0.012, w: 0.88, h: 0.058 },  // spacer above the header row
  event: { x: 0.05, y: 0.012, w: 0.9, h: 0.075 },    // above the card
  journey: { x: 0.05, y: 0.012, w: 0.9, h: 0.068 },  // above the date line
  salford: { x: 0.06, y: 0.032, w: 0.44, h: 0.06 },  // left of the credits, on the photo
  notes: { x: 0.47, y: 0.006, w: 0.37, h: 0.046 },   // clear gap between the blossom clusters
  japan: { x: 0.05, y: 0.008, w: 0.9, h: 0.055 },    // above the agency line
};
/** Layouts whose logo area is pale: the logo uses dark text. */
const LOGO_DARK: Archetype[] = ["aura", "journal", "poster", "notes", "japan"];

function LogoChip({ w, h, brand, style, archetype }: CreativeProps & { archetype: Archetype }) {
  if (!style.showLogo) return null;
  const u = Math.min(w, h) / 1080;
  const z = LOGO_ZONES[archetype] ?? DEFAULT_ZONE;
  const jc = style.logoPos === "left" ? "flex-start" : style.logoPos === "center" ? "center" : "flex-end";
  return (
    <div style={{ position: "absolute", left: z.x * w, top: z.y * h, width: z.w * w, height: z.h * h, display: "flex", alignItems: "center", justifyContent: jc, pointerEvents: "none", zIndex: 20 }}>
      <Logo brand={brand} style={{ ...style, logoPos: "left" }} u={u} size={58} light={!LOGO_DARK.includes(archetype)} maxH={z.h * h} maxW={z.w * w} />
    </div>
  );
}

const norm = (t: string) => t.toLowerCase().replace(/\s+/g, " ").trim();

/** Which on-canvas strings belong to which text key, so a per-text font can be applied. */
function fontTargets(text: CreativeText, brand: BrandKit) {
  const m = new Map<string, string>();
  const add = (k: string, v?: string) => {
    const n = norm(v ?? "");
    if (n.length > 0 && !m.has(n)) m.set(n, k);
  };
  const head = (k: string, v: string) => {
    add(k, v);
    const [rest, last] = splitLast(v);
    add(k, rest); add(k, last);
    v.split(",").forEach((x) => add(k, x));
  };
  head("headline", text.headline);
  add("sub", text.sub); add("cta", text.cta); add("price", text.price); add("tag", text.tag);
  text.bullets.forEach((b) => add("bullets", b));
  Object.entries(text.fields).forEach(([k, v]) => { if (v !== "1") head(k, v); });
  add("contact", brand.website); add("contact", brand.phone); add("contact", brand.email);
  add("agency", brand.agencyName);
  brand.agencyName.split(/\s+/).forEach((x) => { if (x.length > 2) add("agency", x); });
  return m;
}

export function TemplateCanvas({ archetype, ...props }: CreativeProps & { archetype: Archetype }) {
  // Wide formats (Facebook, LinkedIn, email) can't hold the tall poster layouts.
  const wide = props.w > props.h * 1.15;
  const ref = useRef<HTMLDivElement>(null);
  const { text, brand, style } = props;
  // Render as an element, never call a layout as a plain function: with the
  // React Compiler each layout owns a memo cache, and swapping layouts inside
  // one component instance mixes those caches up.
  const Layout = wide && archetype !== "flyer" ? Wide : ARCHETYPES[archetype];

  // Per-text fonts: find each text on the canvas and swap its font family. The logo is never touched.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>("[data-ffo]").forEach((el) => {
      if (el.style.fontFamily === el.dataset.ffo) el.style.fontFamily = el.dataset.ff0 ?? "";
      delete el.dataset.ffo; delete el.dataset.ff0;
    });
    const picks = style.fonts;
    if (!picks || !Object.keys(picks).length) return;
    const targets = fontTargets(text, brand);
    root.querySelectorAll<HTMLElement>("*").forEach((el) => {
      if (el.closest("[data-logo]")) return;
      let own = "";
      el.childNodes.forEach((n) => { if (n.nodeType === 3) own += n.textContent ?? ""; });
      const key = targets.get(norm(own));
      const stack = key ? FONT_OPTIONS.find((f) => f.id === picks[key])?.stack : undefined;
      if (!stack) return;
      el.dataset.ff0 = el.style.fontFamily;
      el.style.fontFamily = stack;
      el.dataset.ffo = el.style.fontFamily;
    });
  });

  // Selection box around the text being edited (preview only, never in exports).
  const hl = props.highlight;
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll("[data-hl]").forEach((n) => n.remove());
    if (!hl) return;
    const targets = fontTargets(text, brand);
    const rr = root.getBoundingClientRect();
    if (!rr.width) return;
    const k = props.w / rr.width; // canvas px per screen px
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    root.querySelectorAll<HTMLElement>("*").forEach((el) => {
      if (el.closest("[data-logo],[data-hl]")) return;
      let own = "";
      el.childNodes.forEach((n) => { if (n.nodeType === 3) own += n.textContent ?? ""; });
      if (targets.get(norm(own)) !== hl) return;
      // measure just the text, not a stretched container
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      if (!r.width || !r.height) return;
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    });
    if (!isFinite(x0)) return;
    const pad = 6 * k;
    const box = document.createElement("div");
    box.dataset.hl = "1";
    Object.assign(box.style, {
      position: "absolute", left: `${(x0 - rr.left) * k - pad}px`, top: `${(y0 - rr.top) * k - pad}px`,
      width: `${(x1 - x0) * k + pad * 2}px`, height: `${(y1 - y0) * k + pad * 2}px`,
      border: `${2 * k}px solid #2563EB`, boxSizing: "border-box", pointerEvents: "none", zIndex: "40",
    });
    ["0 0", "100% 0", "0 100%", "100% 100%"].forEach((pos) => {
      const [px, py] = pos.split(" ");
      const d = document.createElement("div");
      const hs = 9 * k;
      Object.assign(d.style, {
        position: "absolute", width: `${hs}px`, height: `${hs}px`, background: "#fff", border: `${1.5 * k}px solid #2563EB`,
        borderRadius: `${2 * k}px`, left: px === "0" ? `${-hs / 2 - k}px` : `calc(100% - ${hs / 2 - k}px)`,
        top: py === "0" ? `${-hs / 2 - k}px` : `calc(100% - ${hs / 2 - k}px)`, boxSizing: "border-box",
      });
      box.appendChild(d);
    });
    root.appendChild(box);
  });

  return (
    <div ref={ref} style={{ width: props.w, height: props.h, fontFamily: props.style.serif ? SERIF : SANS, position: "relative" }}>
      <Layout {...props} />
      {!wide && LOGO_OVERLAY.includes(archetype) && <LogoChip {...props} archetype={archetype} />}
    </div>
  );
}

/** Layouts designed around a serif face start in serif; the user can still switch. */
const SERIF_ARCHS: Archetype[] = ["aura", "journal", "poster", "journey"];
export const defaultSerif = (t: Template, brandFont: string) => t.style?.serif ?? (SERIF_ARCHS.includes(t.archetype) || brandFont === "serif");

// ─── Template catalogue ─────────────────────────────────────────────────────

export type TemplateCategory =
  | "Instagram Posts"
  | "Stories"
  | "Facebook"
  | "WhatsApp Status"
  | "Promotions"
  | "Destination Spotlight"
  | "Seasonal"
  | "Posters"
  | "Print & Email";

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "Posters", "Instagram Posts", "Stories", "Facebook", "WhatsApp Status", "Promotions", "Destination Spotlight", "Seasonal", "Print & Email",
];

export type Template = {
  id: string;
  name: string;
  category: TemplateCategory;
  format: FormatId;
  archetype: Archetype;
  /** `{loc}` is swapped for the photo's location. */
  text: Partial<CreativeText>;
  style?: Partial<Pick<CreativeStyle, "primary" | "secondary" | "serif">>;
};

const T = (
  id: string, name: string, category: TemplateCategory, format: FormatId, archetype: Archetype,
  text: Partial<CreativeText>, style?: Template["style"],
): Template => ({ id, name, category, format, archetype, text, style });

const FEATURES = ["Affordable Flight Tickets", "Best Hotel Deals", "Safe & Secure Travel", "24/7 Client Support"];
const SERVICES = ["Flights", "Hotels", "Experiences"];
const SIX = ["Flights", "Hotels", "Experiences", "Holidays", "Visas", "Tours"];
const BLUE = { primary: "#0B3FD1", secondary: "#F97316" };
const RED = { primary: "#12307A", secondary: "#E11D2E" };

const EVENT_DEFAULTS: Record<string, string> = {
  handle: "/your_agency", title1: "TRAVEL", title2: "EXPO", title3: "AT", title4: "DUBAI",
  label: "LAST DATE FOR", strong: "REGISTRATION", label2: "SPRING", number: "20",
  qr: "1", visit: "Visit Us :", website: "www.example.com", phone1: "+123 456 7890", phone2: "+123 456 7891",
  birds: "1", watermark: "yourbrand.",
};

const JOURNEY_DEFAULTS = { date: "JUNE 2026", issue: "VOL 03", title: "JOURNEY", tag1: "Lakes", tag2: "Mountains", tag3: "Silence", headline: "Swiss Minimal Living", body: "Discover Switzerland through its iconic and hidden destinations. From the dramatic peaks of the Alps to crystal-clear lakes, this edition presents a balance of adventure and tranquility, offering a refined and unforgettable travel experience." };
const SALFORD_DEFAULTS = { credit1: "SEBASTIAN BENNETT", credit2: "PHOTOGRAPHY", h1: "SEE", h2: "BEYOND", h3: "THE", h4: "HORIZON.", body1: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.", name1: "SALF", name2: "ORD", mag: "MAGAZINE", body2: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat." };
const NOTES_DEFAULTS = { title1: "JAPAN TRAVEL", title2: "NOTES", tagline: "A Collection of Small Moments", owner: "Owned by: Lars Peeters", gallery: "1", decor: "1" };
const JAPAN_DEFAULTS = { agency: "Openform Agency", title: "Japan", script: "Travel", price: "$1600", per: "Per person", stamps: "1", place1: "Kyoto", place2: "Mountain Fuji", place3: "Osaka", place4: "Hiroshima", feat1: "Round-trip airfare", feat2: "Comfortable accommodation", feat3: "Explore iconic sights", phoneLabel: "Contact us:", phone: "+123-456-7890", site: "www.reallygreatsite.com" };

export const TEMPLATES: Template[] = [
  // Posters (A4, editable down to every line)
  T("po-journey", "Journey Cover", "Posters", "flyer", "journey", { headline: "Journey", fields: JOURNEY_DEFAULTS }),
  T("po-salford", "Magazine Frame", "Posters", "flyer", "salford", { headline: "Salford", fields: SALFORD_DEFAULTS }, { primary: "#30443a" }),
  T("po-notes", "Travel Notes", "Posters", "flyer", "notes", { headline: "Japan Travel Notes", fields: NOTES_DEFAULTS }, { primary: "#b01c25" }),
  T("po-japan", "Japan Travel Promo", "Posters", "flyer", "japan", { headline: "Japan", fields: JAPAN_DEFAULTS }, { primary: "#5a0f08", secondary: "#ea4b4b" }),

  // Instagram Posts
  T("ig-event", "Event Card", "Instagram Posts", "ig-post", "event",
    { headline: "Travel Expo at Dubai", sub: "Last date for registration", cta: "Spring 20", fields: EVENT_DEFAULTS }),
  T("ig-pack", "Pack Your Bags", "Instagram Posts", "ig-post", "packbags",
    { headline: "Pack Your Bags", sub: "It's time to", tag: "New destinations, new stories, same you — just happier.", cta: "Plan your next trip", bullets: FEATURES }, { primary: "#F97316", secondary: "#F97316" }),
  T("ig-search", "Where To Next", "Instagram Posts", "ig-post", "search",
    { headline: "Where To Next?", sub: "Your journey starts here.", bullets: SIX }, { primary: "#1747C8" }),
  T("ig-notes", "Field Notes", "Instagram Posts", "ig-post", "poster",
    { headline: "{loc}", sub: "Edition 01", tag: "Travel journal", cta: "Step into it", bullets: ["There's a moment where everything shifts — and all that's left is forward."] }, { primary: "#1F4A57", secondary: "#F08A35" }),
  T("ig-stack", "Big Headline", "Instagram Posts", "ig-post", "stack",
    { headline: "Great Trips Start Better", sub: "Itineraries designed around you, not the crowds.", cta: "Swipe", bullets: ["Good", "Better"] }, { primary: "#2742E0" }),
  T("ig-aura", "Editorial Aura", "Instagram Posts", "ig-post", "aura",
    { headline: "{loc}", sub: "Part 1", tag: "A place that feels different the moment you arrive — slow mornings, golden light and nowhere you have to be." }, { primary: "#1D4ED8", secondary: "#38BDF8" }),
  T("ig-framed", "Postcard", "Instagram Posts", "ig-post", "framed",
    { headline: "European summers in movies, now a reality", sub: "{loc}", cta: "Enquire today", bullets: SERVICES }, { primary: "#0B5FD1" }),

  // Stories
  T("st-bold", "Travel More", "Stories", "ig-story", "bold",
    { headline: "Change Your View", cta: "Travel more" }, { primary: "#0B5FD1", secondary: "#FFD166" }),
  T("st-window", "Window Seat", "Stories", "ig-story", "window",
    { headline: "The only hot thing this summer?", sub: "Flight deals to {loc}.", cta: "On domestic flights", price: "12%", tag: "Use coupon code: WELCOME", bullets: SERVICES }, RED),
  T("st-journal", "Quiet Journal", "Stories", "ig-story", "journal",
    { headline: "Alone Not Lost", sub: "Solitude isn't the absence of purpose; it's often where purpose becomes impossible to ignore.", tag: "{loc}" }, { secondary: "#3E8E8A" }),
  T("st-aura", "Aura Story", "Stories", "ig-story", "aura",
    { headline: "{loc}", sub: "Part 1", tag: "Some places don't need an introduction. They simply change how you see everything after." }, { primary: "#1D4ED8", secondary: "#38BDF8" }),
  T("st-pack", "Story Pack", "Stories", "ig-story", "packbags",
    { headline: "Dream Big Travel More", sub: "This season", tag: "Tailor-made journeys, planned by someone who has been there.", cta: "Message me", bullets: FEATURES }, { primary: "#0EA5E9", secondary: "#F97316" }),

  // Facebook (wide)
  T("fb-classic", "Facebook Classic", "Facebook", "fb-post", "wide", { headline: "Discover {loc}", sub: "Tailor-made journeys", cta: "Get a quote" }),
  T("fb-offer", "Facebook Offer", "Facebook", "fb-post", "wide", { headline: "{loc} getaway", sub: "Early-bird rate", cta: "Book today", price: "$1,099" }, { primary: "#E11D48", secondary: "#FDBA74" }),
  T("fb-notes", "Facebook Spotlight", "Facebook", "fb-post", "wide", { headline: "Why clients love {loc}", sub: "Advisor pick", cta: "Let's talk" }, { primary: "#0F766E", secondary: "#5EEAD4" }),

  // WhatsApp Status
  T("wa-card", "Status Card", "WhatsApp Status", "wa-status", "card",
    { headline: "I'm waiting in {loc}", sub: "{loc}", tag: "Come see me up close", bullets: ["Quiet lakes & old towns", "Your holiday starts here"] }, { primary: "#1B3C8C" }),
  T("wa-ad", "Status Deal", "WhatsApp Status", "wa-status", "ad",
    { headline: "Create core memories this summer.", cta: "International flights", price: "12%", tag: "Use coupon code: SUMMER" }, RED),
  T("wa-stack", "Status Headline", "WhatsApp Status", "wa-status", "stack",
    { headline: "Plan Better Journeys Together", sub: "Message me and I'll handle every detail.", cta: "Chat with me", bullets: ["Easy", "Stress-free"] }, { primary: "#128C7E" }),

  // Promotions
  T("promo-ad", "Flight Deal", "Promotions", "ig-post", "ad",
    { headline: "Create core memories this summer.", cta: "International flights", price: "12%", tag: "Use coupon code: WELCOME" }, RED),
  T("promo-window", "Window Offer", "Promotions", "ig-post", "window",
    { headline: "Summer is calling", sub: "Book {loc} for less.", cta: "Hotel + flights", price: "$999", tag: "Limited seats, book early.", bullets: SERVICES }, { primary: "#7C2D12", secondary: "#E11D48" }),
  T("promo-bold", "Bold Promo", "Promotions", "ig-post", "bold", { headline: "Escape The Ordinary", cta: "Book now" }, { primary: "#E11D48", secondary: "#FDE047" }),
  T("promo-event", "Event Card", "Promotions", "ig-square", "cardtop",
    { headline: "{loc} Travel Evening", sub: "Last date to register", cta: "Join us", price: "20" }, { primary: "#1747C8" }),

  // Destination Spotlight
  T("spot-card", "Destination Card", "Destination Spotlight", "ig-square", "card",
    { headline: "I'm waiting in {loc}", sub: "{loc}", tag: "Come see me up close", bullets: ["Cherry blossoms, quiet lakes & city nights", "Your holiday starts here"] }, { primary: "#1B3C8C" }),
  T("spot-aura", "Spotlight Aura", "Destination Spotlight", "ig-post", "aura",
    { headline: "{loc}", sub: "Spotlight", tag: "Our advisors' favourite corner of the world this season." }, { primary: "#0F766E", secondary: "#34D399" }),
  T("spot-pin", "Pinterest Pin", "Destination Spotlight", "pinterest", "packbags",
    { headline: "Best Of {loc}", sub: "Travel guide", tag: "Save this for your next escape.", cta: "Read the guide", bullets: ["Top sights", "Where to stay", "Local food", "Insider tips"] }, { primary: "#E11D48", secondary: "#F59E0B" }),
  T("spot-linkedin", "Professional Spotlight", "Destination Spotlight", "linkedin", "wide",
    { headline: "Why clients love {loc}", sub: "Advisor insight", cta: "Let's talk" }, { primary: "#0F4C81", secondary: "#7DB7E8" }),

  // Seasonal
  T("seas-summer", "Summer Escape", "Seasonal", "ig-post", "framed",
    { headline: "Summer in {loc}, now booking", sub: "Summer 2027", cta: "Plan my summer", bullets: SERVICES }, { primary: "#EA580C" }),
  T("seas-winter", "Winter Notes", "Seasonal", "ig-post", "poster",
    { headline: "Winter", sub: "Season 02", tag: "{loc}", cta: "Book the cosy season", bullets: ["Warm rooms, cold air, the best views of the year."] }, { primary: "#1E3A8A", secondary: "#5B8DEF" }),
  T("seas-holiday", "Holiday Journal", "Seasonal", "ig-story", "journal",
    { headline: "Wishing You Journeys", sub: "Happy holidays from our team — may the new year be full of arrivals.", tag: "Season's greetings" }, { secondary: "#B45309" }),

  // Print & Email
  T("print-flyer", "Destination Flyer", "Print & Email", "flyer", "flyer",
    { headline: "Discover {loc}", sub: "Group journey", cta: "Book your seat", price: "$2,490", bullets: ["7 nights in handpicked stays", "Guided excursions included", "Airport transfers", "Small group, max 12 guests"] }),
  T("print-email", "Email Banner", "Print & Email", "email", "wide", { headline: "Your {loc} escape awaits", sub: "Newsletter", cta: "View itinerary" }),
  T("print-stack", "Poster", "Print & Email", "flyer", "stack",
    { headline: "Great Escapes Start Here", sub: "Handpicked trips by your personal travel advisor.", cta: "Enquire", bullets: ["Easy", "Better"] }, BLUE),
];

export function resolveTemplateText(t: Template, location: string): CreativeText {
  const loc = location?.trim() || "Paradise";
  const fill = (s?: string) => (s ?? "").replace(/\{loc\}/g, loc);
  return {
    headline: fill(t.text.headline),
    sub: fill(t.text.sub),
    cta: fill(t.text.cta),
    price: t.text.price ?? "",
    tag: fill(t.text.tag),
    bullets: (t.text.bullets ?? SERVICES).map(fill),
    fields: t.text.fields ?? {},
  };
}

// ─── Scaled preview ─────────────────────────────────────────────────────────

export function ScaledFrame({
  w, h, children, className, maxHeight, shadow,
}: { w: number; h: number; children: ReactNode; className?: string; maxHeight?: number; shadow?: boolean }) {
  const outer = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.2);

  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const measure = () => {
      const byWidth = el.clientWidth / w;
      setK(maxHeight ? Math.min(byWidth, maxHeight / h) : byWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h, maxHeight]);

  return (
    <div ref={outer} className={className} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ width: w * k, height: h * k, position: "relative", overflow: "hidden", flex: "0 0 auto", boxShadow: shadow ? "0 20px 60px rgba(15,23,42,0.28)" : undefined }}>
        <div style={{ width: w, height: h, transform: `scale(${k})`, transformOrigin: "top left", position: "absolute", left: 0, top: 0 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
