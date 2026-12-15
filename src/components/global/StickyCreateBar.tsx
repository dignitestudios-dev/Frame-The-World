"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAccessControl } from "@/providers/AccessControlProvider";
import { useAuthStore } from "@/store/authStore";
import { isAuthRoute } from "@/lib/authRoutes";

import { useState } from "react";
import CreatePostTypeModal from "@/components/createpost/CreatePostTypeModal";

const CREATE_ACTIONS = [
  {
    image: "/images/icons/one.png",
    title: "Create Post",
    route: "/Createdpost",
    iconClass: "bg-blue-100 border-blue-300",
  },
  {
    image: "/images/icons/two.png",
    title: "Create Frames",
    route: "/CreateFrames",
    iconClass: "bg-purple-100 border-purple-300",
  },
  {
    image: "/images/icons/three.png",
    title: "Create Personal Storage",
    route: "/CreatePersonalStorage",
    iconClass: "bg-blue-100 border-blue-300",
  },
] as const;

export default function StickyCreateBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { executeWithCheck } = useAccessControl();
  const { token, isGuest, _hasHydrated } = useAuthStore();
  const [isPostTypeModalOpen, setIsPostTypeModalOpen] = useState(false);

  if (!_hasHydrated) return null;
  if (isAuthRoute(pathname)) return null;
  if (!token && !isGuest) return null;

  const handleClick = (route: string) => {
    if (route === "/Createdpost") {
      executeWithCheck(() => setIsPostTypeModalOpen(true), {
        isPendingAllowed: false,
      });
      return;
    }
    executeWithCheck(() => router.push(route), { isPendingAllowed: false });
  };

  return (
    <>
      <CreatePostTypeModal
        isOpen={isPostTypeModalOpen}
        onClose={() => setIsPostTypeModalOpen(false)}
      />
      <div aria-hidden className="h-[64px] shrink-0" />
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 flex justify-center bg-transparent px-2 pb-2"
        aria-label="Quick create actions"
      >
        <div className="flex w-fit max-w-full items-center gap-0.5 rounded-full border border-white/60 bg-white/55 p-1 shadow-[0_8px_30px_rgba(15,23,42,0.18)] ring-1 ring-black/5 backdrop-blur-xl backdrop-saturate-150 md:gap-1">
          {CREATE_ACTIONS.map((action) => {
            const isActive = pathname.startsWith(action.route);
            return (
              <button
                key={action.route}
                type="button"
                onClick={() => handleClick(action.route)}
                className={`flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 transition-all active:scale-[0.97] md:gap-2 md:px-3.5 ${
                  isActive ? "bg-white/90 shadow-sm" : "hover:bg-white/60"
                }`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${action.iconClass}`}>
                  <Image src={action.image} alt="" width={15} height={15} className="object-contain" />
                </span>
                <span className={`truncate text-[11px] font-semibold md:text-[13px] ${isActive ? "text-blue-600" : "text-gray-900"}`}>
                  {action.title}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
