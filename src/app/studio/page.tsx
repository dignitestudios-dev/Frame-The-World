"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toPng } from "html-to-image";
import JSZip from "jszip";
import {
  AlertCircle, CalendarClock, Check, Copy, Download, Image as ImageIcon, LayoutTemplate, Loader2, Maximize2, Package, Palette, RefreshCw, Sparkles, Trash2, Type, Upload, X,
} from "lucide-react";
import Header from "@/components/global/header";
import HelpHint from "@/components/help/HelpHint";
import { cn } from "@/lib/utils";
import { useBrandStore } from "@/store/brandStore";
import { useScheduleStore } from "@/store/scheduleStore";
import { useAccessControl } from "@/providers/AccessControlProvider";
import { getOwnPostsApi } from "@/services/postApi";
import { getPostCoverUrl, isPostCoverVideo } from "@/lib/postMedia";
import { downloadBlob, downloadDataUrl, downscaleDataUrl, fileToDataUrl, toDataUrl } from "@/lib/imageData";
import { generateCaption, PLATFORMS, TONES, type Platform, type Tone } from "@/mocks/captions";
import {
  ARCH_FIELDS, FIELD_SPECS, FONT_OPTIONS, defaultSerif, FORMATS, KIT_FORMATS, ScaledFrame, TEMPLATES, TEMPLATE_CATEGORIES, TemplateCanvas, resolveTemplateText,
  type CreativeStyle, type CreativeText, type FormatId, type Template,
} from "@/components/studio/templates";

type Photo = { url: string; location: string; caption: string; categories: string[] };
type Source = "mine" | "device" | "samples";

const SAMPLES = [
  ["santorini", "Santorini, Greece"], ["swiss-alps", "Swiss Alps"], ["maldives", "Maldives"], ["positano", "Positano, Italy"],
  ["iceland", "Iceland"], ["bali", "Bali, Indonesia"], ["dubai", "Dubai, UAE"], ["bridge", "Jinzhou Bridge, China"],
  ["bedroom", "Resort Suite"], ["bathroom", "Spa Bathroom"], ["living", "Modern Living Room"], ["lounge", "Hotel Lounge"],
  ["cabin", "Cabin Lounge"], ["wicker", "Beach Lounge"], ["motorbike", "Sport Motorbike"],
].map(([id, location]) => ({
  url: `/images/samples/${id}.jpg`,
  location,
}));

type Panel = "templates" | "photos" | "text" | "style" | "caption" | "schedule" | "export";

const WRITING = ["Looking at your photo…", "Finding the right words…", "Picking the perfect hashtags…", "Adding a little sparkle…"];
const SWATCHES = ["#0000FE", "#6CACDF", "#0F4C81", "#0F766E", "#7C3AED", "#E11D48", "#EA580C", "#111827"];

const settle = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 220)));

function Field({ label, children, count, font }: { label: string; children: React.ReactNode; count?: [number, number]; font?: React.ReactNode }) {
  return (
    <div>
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-gray-600">
        {label}
        {count && (
          <span className={cn("font-normal tabular-nums", count[0] >= count[1] ? "text-amber-600" : "text-gray-400")}>{count[0]}/{count[1]}</span>
        )}
      </span>
      {children}
    </label>
    {font}
    </div>
  );
}
const inputCls =
  "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-gray-900";

function StudioInner() {
  const sp = useSearchParams();
  const brand = useBrandStore((s) => s.brand);
  const { items: scheduled, add: addScheduled, remove: removeScheduled } = useScheduleStore();
  const { executeWithCheck } = useAccessControl();

  const [panel, setPanel] = useState<Panel>("templates");
  const [fullView, setFullView] = useState(false);
  const [vh, setVh] = useState(800);
  const [source, setSource] = useState<Source>("samples");
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [photoState, setPhotoState] = useState<"idle" | "loading" | "ready" | "error">("idle");

  const [category, setCategory] = useState<string>("All");
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [textOv, setTextOv] = useState<Partial<CreativeText>>({});
  const [styleOv, setStyleOv] = useState<Partial<CreativeStyle>>({});

  const [platform, setPlatform] = useState<Platform>("instagram");
  const [tone, setTone] = useState<Tone>("inspiring");
  const [caption, setCaption] = useState("");
  const [nonce, setNonce] = useState(0);
  const [copied, setCopied] = useState(false);

  const [busy, setBusy] = useState<null | "png" | "kit" | "schedule">(null);
  const [stageFmt, setStageFmt] = useState<FormatId | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const tpl: Template = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0];
  const location = photo?.location ?? "";

  const [focusKey, setFocusKey] = useState("");
  const fk = (key: string) => ({ onFocus: () => setFocusKey(key), onBlur: () => setFocusKey((c) => (c === key ? "" : c)) });
  const fontPick = (key: string) => {
    const cur = style.fonts?.[key] ?? "";
    const stack = FONT_OPTIONS.find((f) => f.id === cur)?.stack;
    return (
      <div className="mt-1.5 flex items-center gap-2">
        <select
          aria-label="Font for this text"
          {...fk(key)}
          value={cur}
          style={stack ? { fontFamily: stack } : undefined}
          onChange={(e) => {
            const next = { ...(style.fonts ?? {}) };
            if (e.target.value) next[key] = e.target.value; else delete next[key];
            setStyleOv({ ...styleOv, fonts: next });
          }}
          className="h-8 min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-2 text-xs text-gray-700 outline-none focus:border-gray-900"
        >
          <option value="">Font: design default</option>
          {FONT_OPTIONS.map((f) => <option key={f.id} value={f.id} style={{ fontFamily: f.stack }}>{f.label}</option>)}
        </select>
        {cur && <button type="button" onClick={() => { const next = { ...(style.fonts ?? {}) }; delete next[key]; setStyleOv({ ...styleOv, fonts: next }); }} className="text-[11px] font-semibold text-gray-500 hover:text-gray-900">Reset</button>}
      </div>
    );
  };

  const text: CreativeText = useMemo(
    () => {
      const base = resolveTemplateText(tpl, location);
      return { ...base, ...textOv, fields: textOv.fields ?? base.fields };
    },
    [tpl, location, textOv],
  );
  const style: CreativeStyle = useMemo(
    () => ({
      primary: tpl.style?.primary ?? brand.primary,
      secondary: tpl.style?.secondary ?? brand.secondary,
      serif: defaultSerif(tpl, brand.font),
      logoPos: "left",
      logoSize: 1,
      showLogo: true,
      showContact: true,
      overlay: 1,
      ...styleOv,
    }),
    [tpl, brand, styleOv],
  );

  const fmt = FORMATS[stageFmt ?? tpl.format];
  const shownPhoto = photoData ?? photo?.url ?? "";

  const selectPhoto = async (p: Photo, preloaded?: string) => {
    setPhoto(p);
    setCaption("");
    setNotice(null);
    if (preloaded) {
      setPhotoData(preloaded);
      setPhotoState("ready");
      return;
    }
    setPhotoData(null);
    setPhotoState("loading");
    try {
      setPhotoData(await toDataUrl(p.url));
      setPhotoState("ready");
    } catch {
      setPhotoState("error");
    }
  };

  // Prefill when arriving from a post ("Marketing kit" button)
  const prefilled = useRef(false);
  useEffect(() => {
    if (prefilled.current) return;
    const url = sp.get("photo");
    if (url) {
      prefilled.current = true;
      selectPhoto({
        url,
        location: sp.get("location") ?? "",
        caption: sp.get("caption") ?? "",
        categories: (sp.get("categories") ?? "").split(",").filter(Boolean),
      });
      setPanel("text");
    } else if (!photo) {
      prefilled.current = true;
      const d = SAMPLES.find((x) => x.url.includes("dubai")) ?? SAMPLES[0];
      selectPhoto({ url: d.url, location: d.location, caption: "", categories: [] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  useEffect(() => {
    const on = () => setVh(window.innerHeight);
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  const mine = useQuery({
    queryKey: ["studio-mine"],
    queryFn: () => getOwnPostsApi({ page: 1, limit: 40 }),
    enabled: panel === "photos" && source === "mine",
  });

  const toList = (res: any): any[] => {
    const raw = res?.data?.data ?? res?.data?.results ?? res?.data ?? [];
    return (Array.isArray(raw) ? raw : []).filter((p: any) => !isPostCoverVideo(p) && getPostCoverUrl(p, ""));
  };
  const postToPhoto = (p: any): Photo => ({
    url: getPostCoverUrl(p, ""),
    location: p.location || p.media?.address || "",
    caption: p.caption || "",
    categories: (p.categories ?? []).map((c: any) => (typeof c === "string" ? c : c?.name)).filter(Boolean),
  });

  const chooseTemplate = (t: Template) => {
    setTemplateId(t.id);
    setTextOv({});
    setStyleOv({});
  };

  const [captionState, setCaptionState] = useState<"idle" | "thinking" | "typing">("idle");
  const [msgIdx, setMsgIdx] = useState(0);
  const timers = useRef<{ wait?: number; type?: number }>({});

  useEffect(() => {
    if (captionState !== "thinking") return;
    const id = window.setInterval(() => setMsgIdx((i) => (i + 1) % WRITING.length), 900);
    return () => window.clearInterval(id);
  }, [captionState]);
  useEffect(() => () => { window.clearTimeout(timers.current.wait); window.clearInterval(timers.current.type); }, []);

  const regenerate = (p: Platform = platform, t: Tone = tone) => {
    const n = nonce + 1;
    setNonce(n);
    window.clearTimeout(timers.current.wait);
    window.clearInterval(timers.current.type);
    setMsgIdx(0);
    setCaption("");
    setCaptionState("thinking");
    timers.current.wait = window.setTimeout(() => {
      const full = generateCaption({ platform: p, tone: t, location, categories: photo?.categories ?? [], brand, nonce: n });
      setCaptionState("typing");
      let i = 0;
      timers.current.type = window.setInterval(() => {
        i += 6;
        setCaption(full.slice(0, i));
        if (i >= full.length) {
          window.clearInterval(timers.current.type);
          setCaption(full);
          setCaptionState("idle");
        }
      }, 16);
    }, 1500);
  };

  const fileBase = `${(location || "creative").split(",")[0].replace(/\W+/g, "-").toLowerCase()}-${tpl.id}`;

  const capture = async (pixelRatio = 1) => {
    if (!stageRef.current) throw new Error("Nothing to render");
    return toPng(stageRef.current, { pixelRatio, width: fmt.w, height: fmt.h, cacheBust: false });
  };

  const doDownload = () =>
    executeWithCheck(async () => {
      setBusy("png");
      try {
        await settle();
        downloadDataUrl(await capture(), `${fileBase}.png`);
      } catch {
        setNotice("Export failed. Try a different photo or upload one from your device.");
      } finally {
        setBusy(null);
      }
    }, { isPendingAllowed: true });

  const doKit = () =>
    executeWithCheck(async () => {
      setBusy("kit");
      try {
        const zip = new JSZip();
        for (const id of KIT_FORMATS) {
          setStageFmt(id);
          await settle();
          const png = await toPng(stageRef.current!, { pixelRatio: 1, width: FORMATS[id].w, height: FORMATS[id].h, cacheBust: false });
          zip.file(`${fileBase}-${id}-${FORMATS[id].w}x${FORMATS[id].h}.png`, png.split(",")[1], { base64: true });
        }
        if (caption) zip.file("caption.txt", caption);
        downloadBlob(await zip.generateAsync({ type: "blob" }), `${fileBase}-marketing-kit.zip`);
      } catch {
        setNotice("Couldn't build the kit. Try a different photo or upload one from your device.");
      } finally {
        setStageFmt(null);
        setBusy(null);
      }
    }, { isPendingAllowed: true });

  const doSchedule = async (when: string, plat: string) => {
    setBusy("schedule");
    try {
      await settle();
      const thumb = await capture(0.25);
      addScheduled({ thumbnail: thumb, platform: plat, caption, scheduledFor: when });
      setOkMsg("Scheduled. You can see it in the list below.");
    } catch {
      setNotice("Couldn't schedule this creative.");
    } finally {
      setBusy(null);
    }
  };

  const hasPhoto = !!photo && photoState !== "loading";
  const visibleTemplates = TEMPLATES.filter((t) => category === "All" || t.category === category);

  const canvas = (w: number, h: number, highlight?: string) => (
    <TemplateCanvas archetype={tpl.archetype} w={w} h={h} photo={shownPhoto} brand={brand} text={text} style={style} highlight={highlight} />
  );

  const grad = { background: "linear-gradient(134.74deg, #6CACDF 3.24%, #0000FE 139.86%)" };
  const sourceList = source === "samples"
    ? SAMPLES.map((s) => ({ key: s.url, ph: { url: s.url, location: s.location, caption: "", categories: [] as string[] } }))
    : toList(mine.data).map((p) => ({ key: p._id, ph: postToPhoto(p) }));
  const sourceLoading = source === "mine" ? mine.isLoading : false;

  const RAIL: { id: Panel; label: string; Icon: typeof Type }[] = [
    { id: "templates", label: "Templates", Icon: LayoutTemplate },
    { id: "photos", label: "Photos", Icon: ImageIcon },
    { id: "text", label: "Text", Icon: Type },
    { id: "style", label: "Style", Icon: Palette },
    { id: "caption", label: "Caption", Icon: Sparkles },
    { id: "schedule", label: "Schedule", Icon: CalendarClock },
    { id: "export", label: "Export", Icon: Download },
  ];

  const colorRow = (label: string, key: "primary" | "secondary") => (
    <div>
      <span className="mb-2 block text-xs font-semibold text-gray-600">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        {SWATCHES.map((c) => (
          <button key={c} aria-label={c} onClick={() => setStyleOv({ ...styleOv, [key]: c })}
            className={cn("h-7 w-7 rounded-full ring-offset-2 transition", style[key].toLowerCase() === c.toLowerCase() && "ring-2 ring-gray-900")} style={{ background: c }} />
        ))}
        <input type="color" value={style[key]} onChange={(e) => setStyleOv({ ...styleOv, [key]: e.target.value })} className="h-7 w-9 cursor-pointer rounded border border-gray-200" aria-label={`Custom ${label}`} />
      </div>
    </div>
  );

  const clearBtn = (label: string, onClear: () => void) => (
    <button type="button" aria-label={`Remove ${label}`} onClick={onClear} className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-800">
      <X className="h-3.5 w-3.5" />
    </button>
  );

  const pill = (active: boolean) =>
    cn("shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition", active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200");

  const canvasH = Math.max(340, vh - 250);

  return (
    <div className="min-h-screen bg-white lg:min-h-0 lg:flex lg:h-[calc(100dvh-64px)] lg:flex-col lg:overflow-hidden">
      <div className="shrink-0"><Header title="Marketing Studio" /></div>

      <div className="flex flex-col lg:min-h-0 lg:flex-1 lg:flex-row">
        {/* ── Sidebar: rail + panel ── */}
        <aside className="order-2 flex min-h-0 flex-col border-t border-gray-200 bg-white lg:order-1 lg:w-[420px] lg:shrink-0 lg:flex-row lg:border-r lg:border-t-0">
          <nav className="flex shrink-0 justify-around gap-1 border-b border-gray-100 bg-white p-2 lg:w-[76px] lg:flex-col lg:justify-start lg:border-b-0 lg:border-r">
            {RAIL.map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setPanel(id)}
                className={cn("flex flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-[11px] font-semibold transition lg:flex-none", panel === id ? "bg-[#eef1ff] text-[#0000FE]" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900")}>
                <Icon className="h-5 w-5" strokeWidth={1.8} />
                {label}
              </button>
            ))}
          </nav>

          <div className="max-h-[52vh] min-h-0 flex-1 overflow-y-auto p-4 lg:max-h-none lg:pb-6">
            {(notice || photoState === "error") && (
              <div className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {notice ?? "We couldn't load this photo for export. You can still preview it, but pick another or upload one to download."}
              </div>
            )}

            {panel === "templates" && (
              <div>
                <h2 className="mb-3 text-base font-semibold text-gray-900">Templates</h2>
                <div className="-mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
                  {["All", ...TEMPLATE_CATEGORIES].map((c) => (
                    <button key={c} onClick={() => setCategory(c)} className={pill(category === c)}>{c}</button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {visibleTemplates.map((t) => {
                    const f = FORMATS[t.format];
                    const tt = { ...resolveTemplateText(t, location) };
                    const st: CreativeStyle = {
                      primary: t.style?.primary ?? brand.primary, secondary: t.style?.secondary ?? brand.secondary,
                      serif: defaultSerif(t, brand.font), logoPos: "left", logoSize: 1, showLogo: true, showContact: true, overlay: 1,
                    };
                    return (
                      <button key={t.id} onClick={() => chooseTemplate(t)} className="group text-left">
                        <div className={cn("flex h-[200px] items-center justify-center overflow-hidden rounded-xl bg-[#f1f3f7] p-2 ring-1 ring-gray-200 transition group-hover:ring-gray-400", templateId === t.id && "ring-2 ring-[#0000FE]")}>
                          {shownPhoto && (
                            <ScaledFrame w={f.w} h={f.h} maxHeight={184} className="max-w-full">
                              <TemplateCanvas archetype={t.archetype} w={f.w} h={f.h} photo={shownPhoto} brand={brand} text={tt} style={st} />
                            </ScaledFrame>
                          )}
                        </div>
                        <p className="mt-1.5 truncate text-xs font-semibold text-gray-900">{t.name}</p>
                        <p className="truncate text-[11px] text-gray-500">{f.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {panel === "photos" && (
              <div>
                <h2 className="mb-3 text-base font-semibold text-gray-900">Photos</h2>
                <div className="mb-3 flex gap-1.5 overflow-x-auto">
                  {([["samples", "Samples"], ["mine", "My photos"], ["device", "Upload"]] as [Source, string][]).map(([k, l]) => (
                    <button key={k} onClick={() => setSource(k)} className={pill(source === k)}>{l}</button>
                  ))}
                </div>
                {source === "device" ? (
                  <label className="flex h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 text-sm text-gray-500 transition hover:border-gray-900 hover:text-gray-900">
                    <Upload className="mb-2 h-6 w-6" strokeWidth={1.5} />
                    Choose a photo from your device
                    <input type="file" accept="image/*" hidden onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const data = await downscaleDataUrl(await fileToDataUrl(f), 2400);
                      selectPhoto({ url: data, location: "", caption: "", categories: [] }, data);
                    }} />
                  </label>
                ) : sourceLoading ? (
                  <div className="grid grid-cols-2 gap-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-lg bg-gray-100" />)}</div>
                ) : sourceList.length === 0 ? (
                  <p className="py-12 text-center text-sm text-gray-400">No photos found here yet.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {sourceList.map(({ key, ph }) => (
                      <button key={key} onClick={() => selectPhoto(ph)}
                        className={cn("group relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-100 transition", photo?.url === ph.url ? "ring-2 ring-[#0000FE] ring-offset-2" : "hover:ring-2 hover:ring-gray-300")}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={ph.url} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                        {ph.location && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-2 pb-1.5 pt-5 text-left text-[11px] font-medium text-white">{ph.location}</span>}
                        {photo?.url === ph.url && <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0000FE] text-white"><Check className="h-3 w-3" /></span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {panel === "text" && (
              <div className="space-y-3">
                <h2 className="text-base font-semibold text-gray-900">Text</h2>
                <p className="text-xs text-gray-500">Edit any text. Press the cross to remove it from the design.</p>
                {FIELD_SPECS[tpl.archetype] ? (
                  <>
                    {FIELD_SPECS[tpl.archetype]!.map((fs) => {
                      const val = text.fields[fs.key] ?? "";
                      const setField = (v: string) => setTextOv({ ...textOv, fields: { ...text.fields, [fs.key]: v } });
                      if (fs.toggle) {
                        return (
                          <label key={fs.key} className="flex cursor-pointer items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5 text-sm font-medium text-gray-800">
                            {fs.label}
                            <input type="checkbox" checked={!!val} onChange={(e) => setField(e.target.checked ? "1" : "")} className="h-4 w-4 accent-[#0000FE]" />
                          </label>
                        );
                      }
                      const long = (fs.max ?? 0) > 100;
                      return (
                        <Field key={fs.key} label={fs.label} count={[val.length, fs.max ?? 60]} font={fontPick(fs.key)}>
                          <div className="relative">
                            {long ? (
                              <textarea rows={3} className={cn(inputCls, "h-auto resize-none py-2 pr-9")} value={val} placeholder="Removed" maxLength={fs.max} {...fk(fs.key)} onChange={(e) => setField(e.target.value)} />
                            ) : (
                              <input className={cn(inputCls, "pr-9")} value={val} placeholder="Removed" {...fk(fs.key)} onChange={(e) => setField(e.target.value)} maxLength={fs.max ?? 60} />
                            )}
                            {val && clearBtn(fs.label, () => setField(""))}
                          </div>
                        </Field>
                      );
                    })}
                    <button type="button" onClick={() => setTextOv({ ...textOv, fields: undefined })} className="text-xs font-semibold text-gray-500 hover:text-gray-900">Restore original text</button>
                  </>
                ) : (
                  <>
                    <Field label="Headline" count={[text.headline.length, 60]} font={fontPick("headline")}><input className={inputCls} {...fk("headline")} value={text.headline} onChange={(e) => setTextOv({ ...textOv, headline: e.target.value })} maxLength={60} /></Field>
                    {(() => {
                      const af = ARCH_FIELDS[tpl.archetype];
                      const clearable = (key: "sub" | "cta" | "tag" | "price", label: string, max: number) => (
                        <Field key={key} label={label} count={[text[key].length, max]} font={fontPick(key)}>
                          <div className="relative">
                            <input className={cn(inputCls, "pr-9")} {...fk(key)} value={text[key]} placeholder="Removed" onChange={(e) => setTextOv({ ...textOv, [key]: e.target.value })} maxLength={max} />
                            {text[key] && clearBtn(label, () => setTextOv({ ...textOv, [key]: "" }))}
                          </div>
                        </Field>
                      );
                      return (
                        <>
                          {af.sub && clearable("sub", af.sub, 70)}
                          {af.tag && clearable("tag", af.tag, 120)}
                          {af.cta && clearable("cta", af.cta, 28)}
                          {af.price && clearable("price", af.price, 10)}
                          {af.bullets && (
                            <Field label={af.bullets} font={fontPick("bullets")}>
                              <textarea rows={4} className={cn(inputCls, "h-auto py-2")} {...fk("bullets")} value={text.bullets.join("\n")} onChange={(e) => setTextOv({ ...textOv, bullets: e.target.value.split("\n") })} />
                            </Field>
                          )}
                        </>
                      );
                    })()}
                  </>
                )}
                <div className="space-y-2 border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-600">Agency name &amp; contact text</p>
                  <div onFocusCapture={() => setFocusKey("agency")} onBlurCapture={() => setFocusKey("")}>{fontPick("agency")}</div>
                  <div className="text-[11px] text-gray-400">Agency name font (the logo itself is never changed)</div>
                  <div onFocusCapture={() => setFocusKey("contact")} onBlurCapture={() => setFocusKey("")}>{fontPick("contact")}</div>
                  <div className="text-[11px] text-gray-400">Phone, email and website font</div>
                </div>
              </div>
            )}

            {panel === "style" && (
              <div className="space-y-5">
                <h2 className="text-base font-semibold text-gray-900">Style</h2>
                {colorRow("Main color", "primary")}
                {colorRow("Accent color", "secondary")}
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Font style">
                    <select className={inputCls} value={style.serif ? "serif" : "sans"} onChange={(e) => setStyleOv({ ...styleOv, serif: e.target.value === "serif" })}>
                      <option value="sans">Modern sans</option><option value="serif">Classic serif</option>
                    </select>
                  </Field>
                  <Field label="Logo position">
                    <select className={inputCls} value={style.logoPos} onChange={(e) => setStyleOv({ ...styleOv, logoPos: e.target.value as CreativeStyle["logoPos"] })}>
                      <option value="left">Left</option><option value="center">Center</option><option value="right">Right</option>
                    </select>
                  </Field>
                </div>
                <Field label={`Logo size · ${Math.round(style.logoSize * 100)}%`}>
                  <input type="range" min={0.6} max={2} step={0.05} value={style.logoSize} onChange={(e) => setStyleOv({ ...styleOv, logoSize: Number(e.target.value) })} className="w-full accent-[#0000FE]" />
                  <div className="mt-1 flex justify-between text-[10px] text-gray-400"><span>Small</span><span>Large</span></div>
                </Field>
                <Field label={`Photo shading · ${Math.round(style.overlay * 100)}%`}>
                  <input type="range" min={0.3} max={1.4} step={0.05} value={style.overlay} onChange={(e) => setStyleOv({ ...styleOv, overlay: Number(e.target.value) })} className="w-full accent-[#0000FE]" />
                </Field>
                <div className="space-y-2 text-sm">
                  <label className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5">Show logo <input type="checkbox" checked={style.showLogo} onChange={(e) => setStyleOv({ ...styleOv, showLogo: e.target.checked })} className="h-4 w-4 accent-[#0000FE]" /></label>
                  <label className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5">Show contact info <input type="checkbox" checked={style.showContact} onChange={(e) => setStyleOv({ ...styleOv, showContact: e.target.checked })} className="h-4 w-4 accent-[#0000FE]" /></label>
                </div>
                <p className="text-xs text-gray-500">Logo position and logo visibility apply to designs that carry your logo.</p>
                <div className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-xs text-gray-600">
                  <span>{brand.logo ? `Using ${brand.agencyName} branding` : "No logo yet. A monogram is used instead."}</span>
                  <Link href="/brand" className="font-semibold text-[#0000FE]">Brand Kit</Link>
                </div>
                <button type="button" onClick={() => setStyleOv({})} className="text-xs font-semibold text-gray-500 hover:text-gray-900">Reset colors and style</button>
              </div>
            )}

            {panel === "caption" && (
              <div>
                <h2 className="mb-1 text-base font-semibold text-gray-900">Caption</h2>
                <p className="mb-3 text-xs text-gray-500">Pick where it will be posted and the tone, then let it write.</p>
                <div className="mb-2 flex gap-1.5 overflow-x-auto">
                  {PLATFORMS.map((p) => (
                    <button key={p.id} onClick={() => setPlatform(p.id)} className={pill(platform === p.id)}>{p.label}</button>
                  ))}
                </div>
                <select className={cn(inputCls, "mb-3 h-9")} value={tone} onChange={(e) => setTone(e.target.value as Tone)} aria-label="Tone">
                  {TONES.map((t) => <option key={t.id} value={t.id}>{t.label} tone</option>)}
                </select>
                <button onClick={() => regenerate()} disabled={captionState !== "idle"} className="mb-3 flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition disabled:opacity-70" style={grad}>
                  {captionState === "idle" ? <><Sparkles className="h-4 w-4" /> {caption ? "Write another" : "Generate caption"}</> : <><Loader2 className="h-4 w-4 animate-spin" /> Writing…</>}
                </button>

                {captionState === "thinking" ? (
                  <div className="rounded-xl border border-[#d8defe] bg-gradient-to-br from-[#f5f7ff] to-white p-4">
                    <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#0000FE]">
                      <Sparkles className="h-4 w-4 animate-bounce" />
                      <span key={msgIdx} className="animate-[fadeUp_0.4s_ease-out]">{WRITING[msgIdx]}</span>
                    </div>
                    <div className="space-y-2.5">
                      {[92, 100, 78, 96, 60].map((w, i) => (
                        <div key={i} className="h-3 animate-pulse rounded-full bg-gradient-to-r from-[#dfe5ff] via-[#f1f4ff] to-[#dfe5ff]" style={{ width: `${w}%`, animationDelay: `${i * 120}ms` }} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <textarea rows={10} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Your caption will appear here." className="w-full resize-none rounded-xl border border-gray-200 p-3 text-sm leading-relaxed outline-none focus:border-gray-900" />
                    <div className="mt-1.5 flex items-center justify-between text-xs text-gray-500">
                      <span>{caption.length} characters{captionState === "typing" ? " · typing…" : ""}</span>
                      <button onClick={() => { navigator.clipboard?.writeText(caption); setCopied(true); setTimeout(() => setCopied(false), 1400); }} disabled={!caption} className="flex items-center gap-1 font-semibold text-gray-800 disabled:opacity-40">
                        {copied ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy caption</>}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {panel === "schedule" && (
              <SchedulePanel
                busy={busy === "schedule"}
                disabled={!!busy || photoState === "error"}
                okMsg={okMsg}
                onClearMsg={() => setOkMsg(null)}
                onSchedule={doSchedule}
                items={scheduled}
                onRemove={removeScheduled}
              />
            )}

            {panel === "export" && (
              <div>
                <h2 className="mb-1 text-base font-semibold text-gray-900">Export</h2>
                <p className="mb-3 text-xs text-gray-500">Download this design to post anywhere.</p>
                <div className="grid gap-2.5">
                  <button onClick={doDownload} disabled={!!busy || photoState === "error"} className="flex h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold text-white disabled:opacity-50" style={grad}>
                    {busy === "png" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download PNG ({fmt.w}×{fmt.h})
                  </button>
                  <button onClick={doKit} disabled={!!busy || photoState === "error"} className="flex h-11 items-center justify-center gap-2 rounded-full border border-gray-300 text-sm font-semibold transition hover:border-gray-900 disabled:opacity-50">
                    {busy === "kit" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Package className="h-4 w-4" />}
                    {busy === "kit" ? "Building kit…" : `All sizes (${KIT_FORMATS.length} formats, ZIP)`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* ── Main canvas ── */}
        <main className="order-1 flex min-h-[420px] min-w-0 flex-1 flex-col overflow-hidden bg-[#eceff4] lg:order-2">
          <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">{tpl.name}</p>
              <p className="truncate text-xs text-gray-500">{fmt.label} · {fmt.w}×{fmt.h}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <HelpHint topic="the Studio" question="How do I create a post for Instagram?" />
              <button onClick={() => setFullView(true)} disabled={!shownPhoto} className="flex h-9 items-center gap-1.5 rounded-full border border-gray-200 px-3.5 text-xs font-semibold text-gray-800 transition hover:border-gray-900 disabled:opacity-40">
                <Maximize2 className="h-3.5 w-3.5" /> Full view
              </button>
              <button onClick={() => setPanel("export")} className="flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white" style={grad}>
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          </div>
          <div className="flex flex-1 items-center justify-center overflow-auto p-4 md:p-8">
            {shownPhoto ? (
              <div className="w-full max-w-[760px]">
                <ScaledFrame w={fmt.w} h={fmt.h} maxHeight={canvasH} shadow>{canvas(fmt.w, fmt.h, panel === "text" ? focusKey : undefined)}</ScaledFrame>
              </div>
            ) : (
              <div className="text-center text-gray-400"><Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin" /><p className="text-sm">Loading your design…</p></div>
            )}
          </div>
          {photoState === "loading" && <p className="flex items-center justify-center gap-2 pb-3 text-xs text-gray-500"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Preparing photo…</p>}
        </main>
      </div>

      {/* Full view */}
      {fullView && shownPhoto && (
        <div className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/85 p-4" onClick={() => setFullView(false)}>
          <button aria-label="Close full view" onClick={() => setFullView(false)} className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"><X className="h-5 w-5" /></button>
          <div className="w-[92vw] max-w-[1100px]" onClick={(e) => e.stopPropagation()}>
            <ScaledFrame w={fmt.w} h={fmt.h} maxHeight={Math.max(320, vh - 90)}>{canvas(fmt.w, fmt.h)}</ScaledFrame>
          </div>
        </div>
      )}

      {/* Hidden full-size render target used for export */}
      <div aria-hidden style={{ position: "fixed", left: -20000, top: 0, pointerEvents: "none" }}>
        <div ref={stageRef} style={{ width: fmt.w, height: fmt.h }}>{shownPhoto && canvas(fmt.w, fmt.h)}</div>
      </div>

    </div>
  );
}

function SchedulePanel({
  busy, disabled, okMsg, onClearMsg, onSchedule, items, onRemove,
}: {
  busy: boolean; disabled: boolean; okMsg: string | null; onClearMsg: () => void;
  onSchedule: (iso: string, platform: string) => void;
  items: { id: string; thumbnail: string; platform: string; scheduledFor: string }[];
  onRemove: (id: string) => void;
}) {
  const tomorrow = new Date(Date.now() + 86_400_000);
  const [date, setDate] = useState(tomorrow.toISOString().slice(0, 10));
  const [time, setTime] = useState("09:00");
  const [plat, setPlat] = useState("Instagram Post");
  const when = new Date(`${date}T${time}`);
  const valid = !isNaN(+when) && +when > Date.now();
  const sorted = [...items].sort((a, b) => +new Date(a.scheduledFor) - +new Date(b.scheduledFor));
  return (
    <div className="space-y-5">
      <div>
        <h2 className="mb-1 text-base font-semibold text-gray-900">Schedule</h2>
        <p className="text-xs text-gray-500">Queue this design and its caption for a time you choose.</p>
      </div>
      <div className="space-y-3 rounded-2xl bg-gray-50 p-4">
        <Field label="Platform">
          <select className={inputCls} value={plat} onChange={(e) => setPlat(e.target.value)}>
            {["Instagram Post", "Instagram Story", "Facebook Post", "WhatsApp Status", "LinkedIn Post"].map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input type="date" className={inputCls} value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => { setDate(e.target.value); onClearMsg(); }} /></Field>
          <Field label="Time"><input type="time" className={inputCls} value={time} onChange={(e) => { setTime(e.target.value); onClearMsg(); }} /></Field>
        </div>
        {!valid && <p className="text-xs text-red-600">Pick a time in the future.</p>}
        <button disabled={!valid || busy || disabled} onClick={() => { onClearMsg(); onSchedule(when.toISOString(), plat); }}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gray-900 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarClock className="h-4 w-4" />} Schedule post
        </button>
        {okMsg && <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700"><Check className="h-3.5 w-3.5" /> {okMsg}</p>}
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold">Coming up ({sorted.length})</h3>
        {sorted.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-200 py-8 text-center text-xs text-gray-400">Nothing scheduled yet.</p>
        ) : (
          <ul className="space-y-2">
            {sorted.map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-xl border border-gray-100 p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.thumbnail} alt="" className="h-12 w-12 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{s.platform}</p>
                  <p className="text-xs text-gray-500">{new Date(s.scheduledFor).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</p>
                </div>
                <button onClick={() => onRemove(s.id)} aria-label="Remove scheduled post" className="p-2 text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={null}>
      <StudioInner />
    </Suspense>
  );
}
