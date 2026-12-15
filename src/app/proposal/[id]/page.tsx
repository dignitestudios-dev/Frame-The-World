"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toJpeg } from "html-to-image";
import { jsPDF } from "jspdf";
import { ArrowLeft, ArrowDown, ArrowUp, Download, Link2, Loader2, X } from "lucide-react";
import Header from "@/components/global/header";
import HelpHint from "@/components/help/HelpHint";
import ShareFrameModal from "@/components/share/ShareFrameModal";
import { ScaledFrame } from "@/components/studio/templates";
import { SLIDE_H, SLIDE_W, SlideView, THEMES, type DeckMeta, type Slide, type ThemeId } from "@/components/proposal/slides";
import { cn } from "@/lib/utils";
import { useBrandStore } from "@/store/brandStore";
import { useAccessControl } from "@/providers/AccessControlProvider";
import { getFrameByIdApi, getFramePostsApi } from "@/services/frameApi";
import { toDataUrl } from "@/lib/imageData";
import { getPostCoverUrl, isPostCoverVideo } from "@/lib/postMedia";

const FALLBACK = "/images/samples/santorini.jpg";
const SAMPLE_DECK = [
  ["santorini", "Blue domes over the caldera, steps from your suite"],
  ["positano", "Pastel cliffside villages, seen from the water"],
  ["maldives", "A private-island lagoon for the final stop"],
  ["swiss-alps", "Alpine meadows and a mountain hut lunch"],
  ["bali", "Rice-terrace mornings above the valley"],
  ["iceland", "Walk behind the waterfall at golden hour"],
].map(([n, c]) => ({ url: `/images/samples/${n}.jpg`, caption: c }));
const inputCls = "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-900";

export default function ProposalPage() {
  const { id: frameId } = useParams<{ id: string }>();
  const router = useRouter();
  const brand = useBrandStore((s) => s.brand);
  const { executeWithCheck } = useAccessControl();

  const frameQ = useQuery({ queryKey: ["frame-details", frameId], queryFn: () => getFrameByIdApi(frameId), enabled: !!frameId });
  const postsQ = useQuery({ queryKey: ["frame-posts", frameId], queryFn: () => getFramePostsApi(frameId, { page: 1, limit: 20 }), enabled: !!frameId });

  const frame = frameQ.data?.data;
  const [useSamples, setUseSamples] = useState(false);
  // `media` is an array in the current API (older posts had a single object): normalise to one cover URL per post.
  const realPosts = useMemo(
    () =>
      ((postsQ.data?.data ?? []) as unknown[])
        .filter((p) => !isPostCoverVideo(p))
        .map((p) => ({ post: p as { _id: string; caption?: string }, url: getPostCoverUrl(p, "") }))
        .filter((x) => !!x.url && !/\.(mp4|mov)(\?|$)/i.test(x.url))
        .map((x) => ({ _id: x.post._id, caption: x.post.caption, media: { location: x.url } })),
    [postsQ.data],
  );
  // An empty Frame can still try the builder with the bundled sample photos.
  const posts = useMemo(
    () => (useSamples && realPosts.length === 0
      ? (SAMPLE_DECK.map((s, i) => ({ _id: `sample-${i}`, media: { location: s.url }, caption: s.caption })) as unknown as typeof realPosts)
      : realPosts),
    [useSamples, realPosts],
  );

  const location = [frame?.city, frame?.state, frame?.country].filter(Boolean).join(", ");
  const coverUrl = frame?.cover?.location || posts[0]?.media?.location || FALLBACK;

  const [theme, setTheme] = useState<ThemeId>("classic");
  const [client, setClient] = useState("");
  const [title, setTitle] = useState<string | null>(null);
  const [note, setNote] = useState(
    "I've gathered a selection of real, recent photographs to help you picture this journey. Each one was taken by a verified travel advisor. Let me know which moments speak to you and I'll shape the perfect itinerary.",
  );
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [order, setOrder] = useState<string[] | null>(null);
  const [current, setCurrent] = useState(0);
  const [data, setData] = useState<Record<string, string>>({});
  const [exporting, setExporting] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const slideRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Pre-load every photo as a data URL so the PDF can render them
  useEffect(() => {
    const urls = Array.from(new Set([coverUrl, ...posts.map((p) => p.media!.location!)]));
    let cancelled = false;
    urls.forEach(async (u) => {
      try {
        const d = await toDataUrl(u);
        if (!cancelled) setData((m) => (m[u] ? m : { ...m, [u]: d }));
      } catch { /* keep original URL */ }
    });
    return () => { cancelled = true; };
  }, [coverUrl, posts]);

  const src = (u: string) => data[u] ?? u;

  const baseSlides: Slide[] = useMemo(() => {
    const list: Slide[] = [{ id: "cover", kind: "cover" }, { id: "note", kind: "note" }];
    posts.forEach((p) => list.push({ id: `p-${p._id}`, kind: "photo", url: p.media!.location!, caption: p.caption ?? "" }));
    if (posts.length >= 4) list.push({ id: "grid", kind: "grid", urls: posts.slice(0, 6).map((p) => p.media!.location!) });
    list.push({ id: "contact", kind: "contact" });
    return list;
  }, [posts]);

  const ordered = useMemo(() => {
    const map = new Map(baseSlides.map((s) => [s.id, s]));
    const ids = order ?? baseSlides.map((s) => s.id);
    const seen = ids.filter((i) => map.has(i));
    const extra = baseSlides.filter((s) => !seen.includes(s.id)).map((s) => s.id);
    return [...seen, ...extra].map((i) => map.get(i)!).filter((s) => !removed.has(s.id));
  }, [baseSlides, order, removed]);

  const safeCurrent = Math.min(current, Math.max(0, ordered.length - 1));

  const meta: DeckMeta = {
    title: title ?? frame?.title ?? "Your journey",
    location,
    client,
    note,
    cover: src(coverUrl),
    date: new Date().toLocaleDateString([], { month: "long", year: "numeric" }),
  };

  const move = (id: string, dir: -1 | 1) => {
    const ids = ordered.map((s) => s.id);
    const i = ids.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    setOrder(ids);
    setCurrent(j);
  };

  const downloadPdf = () =>
    executeWithCheck(async () => {
      setExporting(true);
      setError(null);
      try {
        await new Promise((r) => setTimeout(r, 150));
        const pdf = new jsPDF({ orientation: "landscape", unit: "px", format: [SLIDE_W, SLIDE_H], compress: true });
        for (let i = 0; i < ordered.length; i++) {
          const node = slideRefs.current[ordered[i].id];
          if (!node) continue;
          const img = await toJpeg(node, { quality: 0.92, pixelRatio: 1, width: SLIDE_W, height: SLIDE_H, cacheBust: false });
          if (i > 0) pdf.addPage([SLIDE_W, SLIDE_H], "landscape");
          pdf.addImage(img, "JPEG", 0, 0, SLIDE_W, SLIDE_H);
        }
        pdf.save(`${(meta.title || "proposal").replace(/\W+/g, "-").toLowerCase()}-proposal.pdf`);
      } catch {
        setError("We couldn't build the PDF. Please try again in a moment.");
      } finally {
        setExporting(false);
      }
    }, { isPendingAllowed: true });

  const loading = frameQ.isLoading || postsQ.isLoading;
  const cur = ordered[safeCurrent];

  return (
    <div className="min-h-screen bg-white">
      <Header title="Client Proposal" />
      <div className="mx-auto max-w-[1320px] px-4 py-5 md:px-8">
        <div className="mb-4 flex items-center justify-between">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900">
            <ArrowLeft className="h-4 w-4" /> Back to Frame
          </button>
          <HelpHint topic="proposals" question="How do I download the proposal PDF?" />
        </div>

        {loading ? (
          <div className="flex h-96 items-center justify-center text-gray-400"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : posts.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-sm text-gray-500">This Frame has no photos yet. Add some posts to build a proposal.</p>
            <button onClick={() => setUseSamples(true)} className="mt-4 rounded-full border border-gray-300 px-5 py-2.5 text-sm font-semibold hover:border-gray-900">Try it with sample photos</button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* Preview */}
            <div>
              <div className="rounded-2xl bg-gray-50 p-4 md:p-8">
                <div className="shadow-[0_20px_60px_rgba(15,23,42,0.2)]">
                  {cur && (
                    <ScaledFrame w={SLIDE_W} h={SLIDE_H}>
                      <SlideView slide={cur} theme={theme} brand={brand} meta={meta} index={safeCurrent} total={ordered.length} />
                    </ScaledFrame>
                  )}
                </div>
              </div>
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                {ordered.map((s, i) => (
                  <button key={s.id} onClick={() => setCurrent(i)} className={cn("w-[132px] shrink-0 overflow-hidden rounded-lg ring-offset-2 transition", i === safeCurrent ? "ring-2 ring-[#0000FE]" : "ring-1 ring-gray-200 hover:ring-gray-400")}>
                    <ScaledFrame w={SLIDE_W} h={SLIDE_H}>
                      <SlideView slide={s} theme={theme} brand={brand} meta={meta} index={i} total={ordered.length} />
                    </ScaledFrame>
                  </button>
                ))}
              </div>
            </div>

            {/* Controls */}
            <aside className="space-y-5">
              <div className="grid gap-3">
                <button onClick={downloadPdf} disabled={exporting} className="flex h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold text-white disabled:opacity-60" style={{ background: "linear-gradient(134.74deg, #6CACDF 3.24%, #0000FE 139.86%)" }}>
                  {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} {exporting ? "Building PDF…" : `Download PDF (${ordered.length} slides)`}
                </button>
                <button onClick={() => executeWithCheck(() => setShareOpen(true), { isPendingAllowed: true })} className="flex h-11 items-center justify-center gap-2 rounded-full border border-gray-300 text-sm font-semibold hover:border-gray-900">
                  <Link2 className="h-4 w-4" /> Share as client link
                </button>
                {error && <p className="text-xs text-red-600">{error}</p>}
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-gray-600">Theme</span>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(THEMES) as ThemeId[]).map((k) => (
                    <button key={k} onClick={() => setTheme(k)} className={cn("rounded-lg border px-2 py-2 text-xs font-semibold transition", theme === k ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 hover:border-gray-400")}>
                      {THEMES[k].label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block"><span className="mb-1.5 block text-xs font-semibold text-gray-600">Proposal title</span>
                <input className={inputCls} value={title ?? frame?.title ?? ""} onChange={(e) => setTitle(e.target.value)} /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-semibold text-gray-600">Client name</span>
                <input className={inputCls} placeholder="e.g. Emma & Jack" value={client} onChange={(e) => setClient(e.target.value)} /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-semibold text-gray-600">Welcome note</span>
                <textarea rows={5} className="w-full resize-none rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-gray-900" value={note} onChange={(e) => setNote(e.target.value)} /></label>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-gray-600">Slides</span>
                <ul className="max-h-64 space-y-1 overflow-y-auto">
                  {ordered.map((s, i) => (
                    <li key={s.id} className={cn("flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs", i === safeCurrent ? "bg-gray-100" : "")}>
                      <button className="min-w-0 flex-1 truncate text-left font-medium capitalize" onClick={() => setCurrent(i)}>{i + 1}. {s.kind === "photo" ? "Photo" : s.kind}</button>
                      <button aria-label="Move up" onClick={() => move(s.id, -1)} className="p-1 text-gray-400 hover:text-gray-900"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button aria-label="Move down" onClick={() => move(s.id, 1)} className="p-1 text-gray-400 hover:text-gray-900"><ArrowDown className="h-3.5 w-3.5" /></button>
                      {s.kind !== "cover" && (
                        <button aria-label="Remove slide" onClick={() => setRemoved(new Set(removed).add(s.id))} className="p-1 text-gray-400 hover:text-red-600"><X className="h-3.5 w-3.5" /></button>
                      )}
                    </li>
                  ))}
                </ul>
                {removed.size > 0 && <button onClick={() => setRemoved(new Set())} className="mt-1 text-xs font-semibold text-[#0000FE]">Restore removed slides</button>}
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Hidden full-size slides for PDF capture */}
      <div aria-hidden style={{ position: "fixed", left: -30000, top: 0, pointerEvents: "none" }}>
        {ordered.map((s, i) => (
          <div key={s.id} ref={(el) => { slideRefs.current[s.id] = el; }} style={{ width: SLIDE_W, height: SLIDE_H }}>
            <SlideView
              slide={s.kind === "photo" ? { ...s, url: src(s.url) } : s.kind === "grid" ? { ...s, urls: s.urls.map(src) } : s}
              theme={theme} brand={brand} meta={meta} index={i} total={ordered.length}
            />
          </div>
        ))}
      </div>

      <ShareFrameModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        frame={{ id: frameId, title: meta.title, location, cover: coverUrl }}
        photos={posts.map((p) => ({ id: p._id, url: p.media!.location!, caption: p.caption ?? "" }))}
      />
    </div>
  );
}
