"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Eye, ExternalLink, Link2, Trash2, Undo2, Ban } from "lucide-react";
import Header from "@/components/global/header";
import HelpHint from "@/components/help/HelpHint";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/mock";
import { useShareStore, type SharedBoard } from "@/store/shareStore";
import { DEMO_BOARDS } from "@/mocks/demoBoards";

function status(b: SharedBoard): { label: string; cls: string } {
  if (b.revoked) return { label: "Revoked", cls: "bg-red-50 text-red-600" };
  if (b.expiresAt && +new Date(b.expiresAt) < Date.now()) return { label: "Expired", cls: "bg-gray-100 text-gray-600" };
  return { label: "Active", cls: "bg-emerald-50 text-emerald-700" };
}

export default function SharedBoardsPage() {
  const { boards, importBoard, revoke, restore, remove } = useShareStore();
  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);

  useEffect(() => {
    const finish = () => {
      setHydrated(true);
      if (!localStorage.getItem("ftw-boards-seeded-v2")) {
        localStorage.setItem("ftw-boards-seeded-v2", "1");
        DEMO_BOARDS.forEach((d) => { if (!useShareStore.getState().boards.some((b) => b.token === d.token)) importBoard(d); });
      }
    };
    if (useShareStore.persist.hasHydrated()) finish();
    else return useShareStore.persist.onFinishHydration(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalViews = boards.reduce((n, b) => n + b.views, 0);
  const active = boards.filter((b) => status(b).label === "Active").length;
  const linkFor = (t: string) => `${window.location.origin}/b/${t}`;

  return (
    <div className="min-h-screen bg-white">
      <Header title="Client Boards" />
      <div className="mx-auto max-w-[900px] px-4 py-6 md:px-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Shared Frames</h2>
            <p className="mt-1 text-sm text-gray-500">
              Private links your clients can open without an account. Share a new one from any Frame.
            </p>
          </div>
          <HelpHint topic="Client boards" question="How do I share a Frame with a client?" />
        </div>

        <div className="mb-6 grid grid-cols-3 gap-3">
          {[
            ["Active links", active],
            ["Total views", totalViews],
            ["Boards shared", boards.length],
          ].map(([l, v]) => (
            <div key={l as string} className="rounded-2xl border border-gray-100 px-4 py-4">
              <p className="text-2xl font-semibold tracking-tight">{v}</p>
              <p className="text-xs text-gray-500">{l}</p>
            </div>
          ))}
        </div>

        {hydrated && boards.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-200 py-16 text-center">
            <Link2 className="mb-3 h-8 w-8 text-gray-300" strokeWidth={1.4} />
            <p className="text-sm font-semibold">No shared boards yet</p>
            <p className="mt-1 max-w-xs text-xs text-gray-500">Open any Frame and choose Share with client to create a private link.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100">
            {boards.map((b) => {
              const st = status(b);
              return (
                <li key={b.token} className="flex flex-wrap items-center gap-4 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.cover} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1 basis-48">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold">{b.title}</p>
                      <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold", st.cls)}>{st.label}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {b.photos.length} photos · created {timeAgo(b.createdAt)} ago
                      {b.expiresAt && ` · ${new Date(b.expiresAt).getTime() > Date.now() ? "expires" : "expired"} ${new Date(b.expiresAt).toLocaleDateString([], { month: "short", day: "numeric" })}`}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-700">
                      <Eye className="h-3.5 w-3.5" /> <b>{b.views}</b> views
                      {b.lastViewedAt && <span className="text-gray-400">· last {timeAgo(b.lastViewedAt)} ago</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => { navigator.clipboard?.writeText(linkFor(b.token)); setCopied(b.token); setTimeout(() => setCopied(null), 1400); }}
                      className="flex h-9 items-center gap-1.5 rounded-full border border-gray-200 px-3 text-xs font-semibold hover:border-gray-900"
                    >
                      {copied === b.token ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy link</>}
                    </button>
                    <a href={linkFor(b.token)} target="_blank" rel="noreferrer" aria-label="Open board" className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 hover:border-gray-900">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    {b.revoked ? (
                      <button onClick={() => restore(b.token)} aria-label="Restore link" title="Restore link" className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 hover:border-gray-900"><Undo2 className="h-3.5 w-3.5" /></button>
                    ) : (
                      <button onClick={() => revoke(b.token)} aria-label="Revoke link" title="Revoke link" className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-700 hover:border-red-500 hover:text-red-600"><Ban className="h-3.5 w-3.5" /></button>
                    )}
                    {confirm === b.token ? (
                      <button onClick={() => { remove(b.token); setConfirm(null); }} className="h-9 rounded-full bg-red-600 px-3 text-xs font-semibold text-white">Delete?</button>
                    ) : (
                      <button onClick={() => { setConfirm(b.token); setTimeout(() => setConfirm(null), 3000); }} aria-label="Delete board" className="flex h-9 w-9 items-center justify-center rounded-full text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-4 text-xs text-gray-400">
          Preview note: links and view counts are stored in this browser until the sharing service is connected.
        </p>
      </div>
    </div>
  );
}
