"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Link2, X } from "lucide-react";
import Link from "next/link";
import { useBrandStore } from "@/store/brandStore";
import { useShareStore, type SharedBoard } from "@/store/shareStore";

type Props = {
  open: boolean;
  onClose: () => void;
  frame: { id: string; title: string; location: string; cover: string };
  photos: { id: string; url: string; caption: string }[];
};

const EXPIRY = [
  { label: "Never expires", days: 0 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

export default function ShareFrameModal({ open, onClose, frame, photos }: Props) {
  const brand = useBrandStore((s) => s.brand);
  const createBoard = useShareStore((s) => s.createBoard);
  const [message, setMessage] = useState(
    "Hi! I've put together a visual inspiration board for your trip. Have a look and tell me what you love.",
  );
  const [days, setDays] = useState(30);
  const [board, setBoard] = useState<SharedBoard | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const link = board ? `${window.location.origin}/b/${board.token}` : "";

  const create = () => {
    setBoard(
      createBoard({
        frameId: frame.id,
        title: frame.title,
        location: frame.location,
        cover: frame.cover,
        photos,
        message,
        brand,
        expiresAt: days ? new Date(Date.now() + days * 86_400_000).toISOString() : null,
      }),
    );
  };

  const close = () => {
    setBoard(null);
    setCopied(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={close}>
      <div className="w-full max-w-md rounded-t-3xl bg-white p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold">Share with a client</h3>
            <p className="mt-0.5 text-xs text-gray-500">A private link. No account needed to view.</p>
          </div>
          <button onClick={close} aria-label="Close" className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>

        {!board ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={frame.cover} alt="" className="h-14 w-14 rounded-lg object-cover" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{frame.title}</p>
                <p className="text-xs text-gray-500">{photos.length} photos · shown under {brand.agencyName}</p>
              </div>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-gray-600">Welcome message</span>
              <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={300}
                className="w-full resize-none rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-gray-900" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-gray-600">Link expires</span>
              <select value={days} onChange={(e) => setDays(Number(e.target.value))}
                className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-900">
                {EXPIRY.map((e) => <option key={e.days} value={e.days}>{e.label}</option>)}
              </select>
            </label>
            <button onClick={create} disabled={photos.length === 0}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white disabled:opacity-50"
              style={{ background: "linear-gradient(134.74deg, #6CACDF 3.24%, #0000FE 139.86%)" }}>
              <Link2 className="h-4 w-4" /> Create private link
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1.5 pl-3">
              <span className="min-w-0 flex-1 truncate text-sm text-gray-700">{link}</span>
              <button
                onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-gray-900 px-3 text-xs font-semibold text-white"
              >
                {copied ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-gray-500">
              Anyone with this link can view the board. You can revoke it anytime from Client boards.
            </p>
            <div className="flex gap-2">
              <a href={link} target="_blank" rel="noreferrer" className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-gray-300 text-sm font-semibold hover:border-gray-900">
                <ExternalLink className="h-4 w-4" /> Preview
              </a>
              <Link href="/shared" className="flex h-11 flex-1 items-center justify-center rounded-full bg-gray-900 text-sm font-semibold text-white">
                Manage links
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
