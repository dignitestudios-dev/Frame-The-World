"use client";

import { useRef, useState } from "react";
import { Check, ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import Header from "@/components/global/header";
import HelpHint from "@/components/help/HelpHint";
import { useBrandStore, type BrandKit } from "@/store/brandStore";
import { downscaleDataUrl, fileToDataUrl } from "@/lib/imageData";
import { FORMATS, ScaledFrame, TEMPLATES, TemplateCanvas, resolveTemplateText } from "@/components/studio/templates";
import { cn } from "@/lib/utils";

const inputCls =
  "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-gray-900";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-gray-600">{label}</span>
      {children}
    </label>
  );
}

export default function BrandKitPage() {
  const { brand, setBrand, reset } = useBrandStore();
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (patch: Partial<BrandKit>) => {
    setBrand(patch);
    setSaved(true);
    setTimeout(() => setSaved(false), 1400);
  };

  const tpl = TEMPLATES[0];
  const f = FORMATS[tpl.format];

  return (
    <div className="min-h-screen bg-white">
      <Header title="Brand Kit" />
      <div className="mx-auto grid max-w-[1100px] gap-8 px-4 py-6 md:px-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold">Your agency branding</h2>
              <p className="mt-1 text-sm text-gray-500">Saved once and applied to every creative, proposal and client board.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn("flex items-center gap-1 text-xs font-medium text-emerald-600 transition-opacity", saved ? "opacity-100" : "opacity-0")}>
                <Check className="h-3.5 w-3.5" /> Saved
              </span>
              <HelpHint topic="the Brand Kit" question="How do I set up my Brand Kit?" />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-gray-600">Logo</span>
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-32 items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50">
                {brand.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={brand.logo} alt="Agency logo" className="max-h-full max-w-full object-contain p-2" />
                ) : (
                  <ImagePlus className="h-6 w-6 text-gray-300" />
                )}
              </div>
              <div className="space-y-2">
                <button onClick={() => fileRef.current?.click()} className="block rounded-full border border-gray-300 px-4 py-1.5 text-sm font-semibold hover:border-gray-900">
                  {brand.logo ? "Replace logo" : "Upload logo"}
                </button>
                {brand.logo && (
                  <button onClick={() => set({ logo: null })} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
                <p className="text-[11px] text-gray-400">PNG with a transparent background works best.</p>
              </div>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                set({ logo: await downscaleDataUrl(await fileToDataUrl(file), 600) });
                e.target.value = "";
              }} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Agency name"><input className={inputCls} value={brand.agencyName} onChange={(e) => set({ agencyName: e.target.value })} /></Field>
            <Field label="Tagline"><input className={inputCls} value={brand.tagline} onChange={(e) => set({ tagline: e.target.value })} /></Field>
            <Field label="Phone"><input className={inputCls} value={brand.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
            <Field label="Email"><input type="email" className={inputCls} value={brand.email} onChange={(e) => set({ email: e.target.value })} /></Field>
            <Field label="Website"><input className={inputCls} value={brand.website} onChange={(e) => set({ website: e.target.value })} /></Field>
            <Field label="Instagram handle"><input className={inputCls} value={brand.instagram} onChange={(e) => set({ instagram: e.target.value })} /></Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Main color">
              <div className="flex items-center gap-2"><input type="color" value={brand.primary} onChange={(e) => set({ primary: e.target.value })} className="h-10 w-12 cursor-pointer rounded-lg border border-gray-200" /><span className="font-mono text-xs text-gray-500">{brand.primary}</span></div>
            </Field>
            <Field label="Accent color">
              <div className="flex items-center gap-2"><input type="color" value={brand.secondary} onChange={(e) => set({ secondary: e.target.value })} className="h-10 w-12 cursor-pointer rounded-lg border border-gray-200" /><span className="font-mono text-xs text-gray-500">{brand.secondary}</span></div>
            </Field>
            <Field label="Typeface">
              <select className={inputCls} value={brand.font} onChange={(e) => set({ font: e.target.value as BrandKit["font"] })}>
                <option value="sans">Modern sans</option><option value="serif">Classic serif</option>
              </select>
            </Field>
          </div>

          <button onClick={() => { reset(); setSaved(true); setTimeout(() => setSaved(false), 1400); }} className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900">
            <RotateCcw className="h-3.5 w-3.5" /> Reset to defaults
          </button>
        </div>

        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Live preview</p>
          <div className="rounded-2xl bg-gray-50 p-5">
            <div className="shadow-[0_16px_50px_rgba(15,23,42,0.16)]">
              <ScaledFrame w={f.w} h={f.h} maxHeight={520}>
                <TemplateCanvas
                  archetype={tpl.archetype} w={f.w} h={f.h} photo="/images/samples/santorini.jpg" brand={brand}
                  text={resolveTemplateText(tpl, "Santorini")}
                  style={{ primary: brand.primary, secondary: brand.secondary, serif: brand.font === "serif", logoPos: "left", logoSize: 1, showLogo: true, showContact: true, overlay: 1 }}
                />
              </ScaledFrame>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
