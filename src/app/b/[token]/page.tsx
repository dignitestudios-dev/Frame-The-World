"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Compass, Expand, Heart, Mail, MapPin, Phone, ShieldCheck, Sparkles, X } from "lucide-react";
import { useShareStore } from "@/store/shareStore";
import { DEMO_BOARDS } from "@/mocks/demoBoards";

function monogram(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
}


const BASE_WORDS = ["Wander", "Explore", "Escape", "Sunsets", "Discover", "Memories", "Adventure", "Paradise", "Roam", "Unwind"];

/** Fades / slides content in as it scrolls into view. */
function Reveal({ children, delay = 0, dir, zoom, className = "" }: { children: React.ReactNode; delay?: number; dir?: "left" | "right"; zoom?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ "--d": `${delay}ms` } as React.CSSProperties}
      className={`reveal ${dir === "left" ? "reveal-left" : dir === "right" ? "reveal-right" : ""} ${zoom ? "reveal-zoom" : ""} ${seen ? "in" : ""} ${className}`}>
      {children}
    </div>
  );
}

/** Big words drifting over the hero, each on its own float loop. */
function Floaters({ words, dark }: { words: string[]; dark?: boolean }) {
  const spots = [
    { l: "6%", t: "14%", s: "text-5xl md:text-7xl", r: -6, d: 7 },
    { l: "62%", t: "10%", s: "text-3xl md:text-5xl", r: 5, d: 9 },
    { l: "76%", t: "38%", s: "text-5xl md:text-8xl", r: -3, d: 11 },
    { l: "30%", t: "30%", s: "text-2xl md:text-4xl", r: 4, d: 8 },
    { l: "8%", t: "58%", s: "text-3xl md:text-6xl", r: 6, d: 10 },
    { l: "52%", t: "62%", s: "text-2xl md:text-4xl", r: -5, d: 12 },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {spots.map((p, i) => (
        <span key={i} className={`absolute select-none font-extrabold uppercase tracking-tight ${p.s} ${dark ? "text-gray-900/[0.06]" : "text-white/[0.14]"}`}
          style={{ left: p.l, top: p.t, "--r": `${p.r}deg`, animation: `floatY ${p.d}s ease-in-out ${i * -1.3}s infinite`, WebkitTextStroke: dark ? undefined : "1px rgba(255,255,255,0.35)", color: dark ? undefined : "transparent" } as React.CSSProperties}>
          {words[i % words.length]}
        </span>
      ))}
    </div>
  );
}

/** Endless sliding ribbon of words. */
function Marquee({ words, bg, reverse }: { words: string[]; bg: string; reverse?: boolean }) {
  const row = [...words, ...words, ...words, ...words];
  return (
    <div className="overflow-hidden py-4 text-white" style={{ background: bg }}>
      <div className="flex w-max whitespace-nowrap" style={{ animation: `${reverse ? "marqueeR" : "marqueeL"} 36s linear infinite` }}>
        {[0, 1].map((k) => (
          <div key={k} className="flex items-center">
            {row.map((w, i) => (
              <span key={i} className="flex items-center text-2xl font-extrabold uppercase tracking-[0.15em] md:text-4xl">
                {w}<Sparkles className="mx-6 h-5 w-5 opacity-70 md:mx-10 md:h-7 md:w-7" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// Public client-facing page: no login, no app chrome, branded by the advisor.
export default function ClientBoardPage() {
  const { token } = useParams<{ token: string }>();
  const [hydrated, setHydrated] = useState(false);
  const stored = useShareStore((s) => s.boards.find((b) => b.token === token));
  const recordView = useShareStore((s) => s.recordView);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    if (useShareStore.persist.hasHydrated()) setHydrated(true);
    else return useShareStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);

  const board = useMemo(() => stored ?? DEMO_BOARDS.find((b) => b.token === token), [stored, token]);
  const expired = !!board?.expiresAt && +new Date(board.expiresAt) < Date.now();
  const available = !!board && !board.revoked && !expired;

  // Count one view per browser session
  useEffect(() => {
    if (!hydrated || !stored || !available) return;
    const key = `ftw-viewed-${token}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    recordView(token);
  }, [hydrated, stored, available, token, recordView]);

  useEffect(() => {
    if (lightbox === null || !board) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % board.photos.length));
      if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + board.photos.length) % board.photos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, board]);

  if (!hydrated) return <div className="min-h-screen bg-white" />;

  if (!board || !available) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <X className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">This board is no longer available</h1>
        <p className="mt-2 max-w-sm text-sm text-gray-500">
          {board?.revoked ? "The advisor has stopped sharing this link." : expired ? "This link has expired." : "We couldn't find this link."}{" "}
          Please contact your travel advisor for a new one.
        </p>
      </main>
    );
  }

  const { brand } = board;
  const fromBoard = [board.location?.split(",")[0], ...board.photos.flatMap((p) => (p.caption || "").split(/\W+/).filter((w) => w.length > 5).slice(0, 1))]
    .filter((w): w is string => !!w).map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  const words = Array.from(new Set([...fromBoard, ...BASE_WORDS])).slice(0, 10);
  const accent = brand.primary;
  const phoneHref = `tel:${brand.phone.replace(/[^\d+]/g, "")}`;

  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-gray-900" style={{ fontFamily: brand.font === "serif" ? "Georgia, serif" : undefined }}>
      {/* Brand bar */}
      <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-5">
          <div className="flex items-center gap-3">
            {brand.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logo} alt={brand.agencyName} className="h-9 max-w-[160px] object-contain" />
            ) : (
              <>
                <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: accent }}>{monogram(brand.agencyName)}</span>
                <span className="text-sm font-semibold">{brand.agencyName}</span>
              </>
            )}
          </div>
          <a href={phoneHref} className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white sm:flex" style={{ background: accent }}>
            <Phone className="h-4 w-4" /> Contact
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative h-[92vh] min-h-[540px] overflow-hidden bg-gray-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={board.cover} alt="" className="kb absolute inset-0 h-full w-full object-cover [animation:kenburns_22s_ease-in-out_infinite_alternate]" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <Floaters words={words} />
        <div className="pointer-events-none absolute inset-5 border border-white/40 md:inset-8" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1100px] px-8 pb-16 text-white md:pb-24">
          <Reveal><span className="inline-block px-4 py-2 text-[11px] font-bold uppercase tracking-[0.3em] text-white" style={{ background: brand.secondary }}>Curated for you</span></Reveal>
          <Reveal delay={150}><h1 className="mt-5 max-w-4xl text-5xl font-extrabold uppercase leading-[0.95] tracking-tight md:text-8xl">{board.title}</h1></Reveal>
          <Reveal delay={300}>
            {board.location && <p className="mt-6 flex items-center gap-2 text-lg text-white/90"><MapPin className="h-5 w-5" /> {board.location}</p>}
            <p className="mt-1 text-sm text-white/70">by {brand.agencyName}</p>
          </Reveal>
        </div>
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/70">
          Scroll
          <span className="relative flex h-9 w-5 justify-center rounded-full border border-white/60"><span className="mt-2 h-2 w-1 animate-bounce rounded-full bg-white" /></span>
        </div>
      </section>

      <Marquee words={words} bg={accent} />

      {/* Message */}
      {board.message && (
        <section className="relative mx-auto max-w-[820px] px-5 py-20">
          <Reveal zoom>
            <div className="relative rounded-[2rem] bg-white p-8 text-center shadow-[0_30px_80px_rgba(15,23,42,0.14)] md:p-14">
              <span className="absolute -top-8 left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full text-5xl font-extrabold leading-none text-white" style={{ background: brand.secondary }}>&ldquo;</span>
              <p className="mt-4 text-xl leading-relaxed text-gray-700 md:text-3xl md:leading-snug">{board.message}</p>
              <p className="mt-8 text-sm font-semibold uppercase tracking-[0.25em]" style={{ color: accent }}>{brand.agencyName}</p>
            </div>
          </Reveal>
        </section>
      )}

      {/* At a glance */}
      <section className="mx-auto max-w-[1100px] px-5 pb-10">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { k: "Moments", v: String(board.photos.length), s: "hand-picked photos" },
            { k: "Destination", v: (board.location || board.title).split(",")[0], s: "your next escape" },
            { k: "Verified", v: "100%", s: "real, recent photos" },
            { k: "Advisor", v: brand.agencyName.split(" ")[0], s: "at your service" },
          ].map((x, i) => (
            <Reveal key={x.k} delay={i * 120} zoom>
              <div className="h-full rounded-3xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gray-400">{x.k}</p>
                <p className="mt-2 truncate text-3xl font-extrabold tracking-tight md:text-4xl" style={{ color: accent }}>{x.v}</p>
                <p className="mt-1 text-xs text-gray-500">{x.s}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Story: one moment at a time */}
      <section className="mx-auto max-w-[1100px] space-y-24 px-5 py-20 md:space-y-32">
        <Reveal><h2 className="text-center text-sm font-bold uppercase tracking-[0.4em] text-gray-400">The journey, moment by moment</h2></Reveal>
        {board.photos.map((p, i) => {
          const flip = i % 2 === 1;
          const w = words[(i * 3) % words.length];
          return (
            <div key={p.id} className="relative grid items-center gap-8 md:grid-cols-12">
              <span aria-hidden className="pointer-events-none absolute -top-10 select-none text-[9rem] font-extrabold leading-none text-transparent md:text-[14rem] [-webkit-text-stroke:1.5px_#e5e7eb]" style={{ [flip ? "right" : "left"]: 0 }}>{String(i + 1).padStart(2, "0")}</span>
              <Reveal className={`${flip ? "md:order-2 md:col-start-6" : ""} md:col-span-7`} dir={flip ? "right" : "left"}>
                <button onClick={() => setLightbox(i)} className="group relative block w-full overflow-hidden rounded-[2rem] bg-gray-100 text-left shadow-[0_30px_70px_rgba(15,23,42,0.2)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={p.caption || board.title} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-[1200ms] group-hover:scale-110" />
                  <span className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 opacity-0 shadow transition group-hover:opacity-100"><Expand className="h-4 w-4" /></span>
                </button>
              </Reveal>
              <Reveal className={`${flip ? "md:order-1 md:col-start-1 md:row-start-1" : ""} relative md:col-span-5`} dir={flip ? "left" : "right"} delay={150}>
                <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] text-white" style={{ background: accent }}><Sparkles className="h-3.5 w-3.5" /> {w}</span>
                <p className="mt-5 text-2xl font-semibold leading-snug tracking-tight md:text-4xl">{p.caption || `Moment ${i + 1}`}</p>
                <div className="mt-6 h-1 w-16 rounded-full" style={{ background: brand.secondary }} />
                <p className="mt-4 text-sm text-gray-500">Tap the photo to see it full size.</p>
              </Reveal>
            </div>
          );
        })}
      </section>

      <Marquee words={[...words].reverse()} bg={brand.secondary} reverse />

      {/* Collage */}
      <section className="bg-gray-50 py-24">
        <div className="mx-auto max-w-[1100px] px-5">
          <Reveal><h2 className="mb-12 text-center text-3xl font-extrabold uppercase tracking-tight md:text-5xl">All the <span style={{ color: accent }}>moments</span></h2></Reveal>
          <div className="columns-2 gap-4 md:columns-3">
            {board.photos.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 120} zoom>
                <button onClick={() => setLightbox(i)} className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-white p-2 text-left shadow-md transition duration-500 hover:-translate-y-2 hover:rotate-1 hover:shadow-2xl" style={{ transform: undefined }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={p.caption || board.title} loading="lazy" className="w-full rounded-xl" />
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="mx-auto max-w-[1100px] px-5 py-24">
        <Reveal><h2 className="mb-12 text-center text-3xl font-extrabold tracking-tight md:text-5xl">Why plan it with {brand.agencyName.split(" ")[0]}?</h2></Reveal>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { Icon: ShieldCheck, t: "Real photos, real places", d: "Every image here was verified, so what you see is what you get." },
            { Icon: Heart, t: "Personal, never generic", d: "Your trip is shaped around how you like to travel, not a template." },
            { Icon: Compass, t: "Every detail handled", d: "Flights, stays and experiences, all in one place with one person." },
          ].map(({ Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 150}>
              <div className="group h-full rounded-3xl border border-gray-100 bg-white p-7 shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-xl">
                <span className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-white" style={{ background: accent }}>
                  <span className="absolute inset-0 rounded-2xl [animation:pulseRing_2.4s_ease-out_infinite]" style={{ background: accent }} />
                  <Icon className="relative h-6 w-6" />
                </span>
                <h3 className="text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Contact */}
      <footer className="relative overflow-hidden border-t border-gray-100 bg-gray-50">
        <Floaters words={words.slice(0, 6)} dark />
        <div className="relative mx-auto flex max-w-[1100px] flex-col items-center gap-5 px-5 py-24 text-center">
          <h2 className="text-4xl font-extrabold uppercase tracking-tight md:text-6xl">Like what <span style={{ color: accent }}>you see?</span></h2>
          <p className="max-w-md text-sm text-gray-500">{brand.tagline}. Get in touch and let&apos;s turn this inspiration into an itinerary.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={phoneHref} className="flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white" style={{ background: accent }}><Phone className="h-4 w-4" /> {brand.phone}</a>
            <a href={`mailto:${brand.email}`} className="flex h-11 items-center gap-2 rounded-full border border-gray-300 bg-white px-6 text-sm font-semibold"><Mail className="h-4 w-4" /> Email me</a>
          </div>
          <p className="text-xs text-gray-400">{brand.website}{brand.instagram ? ` · ${brand.instagram}` : ""}</p>
          <p className="mt-4 text-[11px] text-gray-400">Photos verified by Frame The World</p>
        </div>
      </footer>

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95" onClick={() => setLightbox(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={board.photos[lightbox].url} alt="" className="max-h-[88vh] max-w-[94vw] object-contain" onClick={(e) => e.stopPropagation()} />
          {board.photos[lightbox].caption && (
            <p className="absolute inset-x-0 bottom-6 px-6 text-center text-sm text-white/85">{board.photos[lightbox].caption}</p>
          )}
          <button aria-label="Close" onClick={() => setLightbox(null)} className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white"><X className="h-5 w-5" /></button>
          <button aria-label="Previous" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + board.photos.length) % board.photos.length); }} className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white"><ChevronLeft className="h-5 w-5" /></button>
          <button aria-label="Next" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % board.photos.length); }} className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white"><ChevronRight className="h-5 w-5" /></button>
        </div>
      )}
    </main>
  );
}
