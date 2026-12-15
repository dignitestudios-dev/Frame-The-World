"use client";

import { usePathname } from "next/navigation";
import { MessageCircleQuestion } from "lucide-react";
import { useHelpStore } from "@/store/helpStore";
import { useAuthStore } from "@/store/authStore";
import { isAuthRoute } from "@/lib/authRoutes";

/** Floating entry to the Help Center, available on every signed-in / guest screen. */
export default function HelpLauncher() {
  const pathname = usePathname();
  const { token, isGuest, _hasHydrated } = useAuthStore();
  const { open, openHelp } = useHelpStore();

  if (!_hasHydrated || open) return null;
  if (isAuthRoute(pathname)) return null;
  if (!token && !isGuest) return null;

  return (
    <button
      onClick={() => openHelp()}
      aria-label="Open Help Center"
      className="fixed bottom-[76px] right-3 z-40 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-105 active:scale-95 md:bottom-3 md:right-5"
      style={{ background: "linear-gradient(134.74deg, #6CACDF 3.24%, #0000FE 139.86%)" }}
    >
      <MessageCircleQuestion className="h-6 w-6" />
    </button>
  );
}
