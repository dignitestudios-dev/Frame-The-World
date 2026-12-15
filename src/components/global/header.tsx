"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, BarChart3, Globe, Lock, Pin, Sparkles, Settings, LogOut, LogIn, ChevronRight, FileText, Frame, FolderPlus, CloudCog, Wand2, Palette, Link2, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import NotificationModal from "./notification-modal";
import CreatePostTypeModal from "@/components/createpost/CreatePostTypeModal";
import { Plus } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useMutation, useQuery } from "@tanstack/react-query";
import { logoutApi } from "@/services/authApi";
import { useAccessControl } from "@/providers/AccessControlProvider";
import { useNotificationStore } from "@/store/notificationStore";
import { getUnreadNotificationsCountApi } from "@/services/notificationApi";
import type { LucideIcon } from "lucide-react";
import HelpHint from "@/components/help/HelpHint";

type SidebarMenuItem = {
  icon: LucideIcon;
  label: string;
  hasArrow: boolean;
  route?: string;
  func?: () => void;
  title?: string;
  subtitle?: string;
  isDestructive?: boolean;
};

export default function Header({ title, subtitle }: { title?: string, subtitle?: string }) {
  const router = useRouter();
  const { logout, user, isGuest } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isPostTypeModalOpen, setIsPostTypeModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isFrameType, setIsFrameType] = useState<"public" | "private" | "personal" | null>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const { executeWithCheck } = useAccessControl();
  const { unreadCount, setUnreadCount } = useNotificationStore();

  const { data: totalUnread } = useQuery({
    queryKey: ["notifications-count"],
    queryFn: getUnreadNotificationsCountApi,
    enabled: !!user,
    staleTime: 30_000,
    refetchInterval: 120_000,
  });

  useEffect(() => {
    if (typeof totalUnread === "number") {
      setUnreadCount(totalUnread);
    }
  }, [totalUnread, setUnreadCount]);

  const { mutate: logoutMutate } = useMutation({
    mutationFn: logoutApi,
    onSettled: () => {
      logout();
      router.push("/login");
      setIsMenuOpen(false);
    },
  });

  const handleLogout = () => {
    logoutMutate();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        megaMenuRef.current &&
        !megaMenuRef.current.contains(target)
      ) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (isNotificationOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isNotificationOpen]);

  const guestAccessibleRoutes = ["/home", "/leaderboard"];

  const sidebarMenuBase: SidebarMenuItem[] = [
    { icon: Home, label: "Home", hasArrow: false, route: "/home", title: "Create Post", subtitle: "Shared with everyone.", },
    { icon: FileText, label: "My Posts", hasArrow: false, route: "/Profile?tab=posts", title: "Create Post", subtitle: "Shared with everyone." },
    { icon: BarChart3, label: "Leaderboard", hasArrow: false, route: "/Leaderboard", title: "Create Post", subtitle: "Shared with everyone.", },
    { icon: Globe, label: "Public frames", hasArrow: true, route: "/Profile?tab=frames&visibility=public", func: () => setIsFrameType("public"), title: "Create Post", subtitle: "Shared with everyone.", },
    { icon: Lock, label: "Private frames", hasArrow: true, route: "/Profile?tab=frames&visibility=private", func: () => setIsFrameType("private"), title: "Create Post", subtitle: "Shared with everyone.", },
    { icon: Pin, label: "Personal Storage", hasArrow: true, route: "/Profile?tab=space", func: () => setIsFrameType("personal"), title: "Create Post", subtitle: "Shared with everyone.", },
    { icon: Sparkles, label: "AI Content generator", hasArrow: false, route: "/AiGenerator", title: "Create Post", subtitle: "Shared with everyone.", },
    { icon: Wand2, label: "Marketing Studio", hasArrow: false, route: "/studio", title: "Marketing Studio", subtitle: "Branded creatives." },
    { icon: Link2, label: "Client Boards", hasArrow: false, route: "/shared", title: "Client Boards", subtitle: "Private client links." },
    { icon: Palette, label: "Brand Kit", hasArrow: false, route: "/brand", title: "Brand Kit", subtitle: "Logo and contact info." },
    { icon: Settings, label: "Settings", hasArrow: false, title: "Create Post", subtitle: "Shared with everyone.", route: "/settings" },
  ];

  const sidebarItems: SidebarMenuItem[] = isGuest
    ? [
        ...sidebarMenuBase,
        {
          icon: LogIn,
          label: "Login",
          hasArrow: false,
          route: "/login",
          title: "Create Post",
          subtitle: "Shared with everyone.",
        },
      ]
    : [
        ...sidebarMenuBase,
        {
          icon: LogOut,
          label: "Logout",
          hasArrow: false,
          isDestructive: true,
          title: "Create Post",
          subtitle: "Shared with everyone.",
          func: handleLogout,
        },
      ];


  const contentCards = [
    { image: "/images/icons/one.png", title: "Create Post", subtitle: "Shared with everyone.", color: "bg-blue-100", route: "/Createdpost" },
    { image: "/images/icons/two.png", title: "Create Frames", subtitle: "Shared with everyone.", color: "bg-purple-100", route: "/CreateFrames" },
    { image: "/images/icons/three.png", title: "Create Personal Storage", subtitle: "Save before posting.", color: "bg-blue-100", route: "/CreatePersonalStorage" },
  ];
  const handleCardClick = (route: string) => {
    if (route === "/Createdpost") {
      executeWithCheck(
        () => {
          setIsMenuOpen(false);
          setIsPostTypeModalOpen(true);
        },
        { isPendingAllowed: false }
      );
      return;
    }
    // Content cards like "Create Post" are restricted for pending users
    executeWithCheck(() => {
      router.push(route);
      setIsMenuOpen(false);
    }, { isPendingAllowed: false });
  };
  const frames = [
    {
      id: 1,
      image: "/images/1.jpg", // Replace with your image URL
      name: "Frame name here",
    },
    {
      id: 2,
      image: "/images/2.jpg", // Replace with your image URL
      name: "Frame name here",
    },
    {
      id: 3,
      image: "/images/3.jpg", // Replace with your image URL
      name: "Frame name here",
    },
    {
      id: 4,
      image: "/images/4.jpg", // Replace with your image URL
      name: "Frame name here",
    },
    {
      id: 3,
      image: "/images/3.jpg", // Replace with your image URL
      name: "Frame name here",
    },
    {
      id: 1,
      image: "/images/5.jpg", // Replace with your image URL
      name: "Frame name here",
    },
    {
      id: 2,
      image: "/images/1.jpg", // Replace with your image URL
      name: "Frame name here",
    },

  ];
  const pathname = usePathname();

  const activeItem = sidebarItems.find(
    (item) => item.route?.toLowerCase() === pathname.toLowerCase()
  );

  const headerTitle = activeItem?.label || "Dashboard";
  const headerSubtitle = activeItem?.subtitle || "";
  return (
    <>
      {/* Backdrop Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0  backdrop-blur-xs z-40"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-4 md:px-8 py-3 md:py-4 transition-all">
        <div className="flex items-center justify-between max-w-[1440px] mx-auto">
          {/* Left side - Logo and Title */}
          <div className="flex items-center gap-3 md:gap-4 relative" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="cursor-pointer active:scale-95 transition-transform"
            >
              <Image
                src="/images/menu.png"
                alt="Menu"
                height={40}
                width={40}
                className="md:w-[50px] md:h-[50px]"
              />
            </button>

            <div className="overflow-hidden">
              <h1 className="text-lg md:text-xl font-[800] text-gray-900 truncate">
                {title || headerTitle}
              </h1>
              {/* <p className="text-[12px] md:text-[14px] text-black xs:block truncate">
                {subtitle || headerSubtitle}
              </p> */}
            </div>
          </div>

          {/* Right side - User info and actions */}
          <div className="flex items-center gap-8 md:gap-12">
            {/* User profile with level badge */}
            <div className="flex items-center gap-2">
              <div
                className="flex cursor-pointer items-center gap-2"
                onClick={() => router.push("/Profile")}
              >
                <div className="relative">
                  <Image
                    src={user?.profilePicture?.location || user?.profilePicture || "/images/person.png"}
                    alt="User"
                    width={36}
                    height={36}
                    className="rounded-full cursor-pointer object-cover h-[36px] md:w-[40px] md:h-[40px] border border-gray-100"
                  />
                </div>
                <span className="font-semibold text-xs md:text-sm text-gray-900 hidden sm:block truncate max-w-[100px]">
                  {user?.name || "User"}
                </span>
              </div>

              {/* Level Badge - Hide on tiny screens */}
              {/* <div className="relative">
                <Image
                  src="/images/awarrd.png"
                  alt="Award"
                  width={30}
                  height={30}
                  className="rounded-full md:w-[36px] md:h-[36px]"
                />
              </div> */}
            </div>
            <div className="flex items-center gap-6" >


              <HelpHint topic={title || headerTitle} />

              {/* Search button */}
              <button
                onClick={() => router.push("/search")}
                className="active:scale-90 transition-transform"
              >
                <Image
                  src="/images/search.png"
                  alt="Search"
                  height={40}
                  width={40}
                  className="md:w-[50px] md:h-[50px]"
                />
              </button>

              {/* Bell button with unread badge */}
              <button
                onClick={() =>  setIsNotificationOpen(!isNotificationOpen)}
                className="cursor-pointer active:scale-90 transition-transform relative"
              >
                <Image
                  src="/images/notifaction.png"
                  alt="Notification"
                  height={40}
                  width={40}
                  className="md:w-[50px] md:h-[50px]"
                />
                {unreadCount > 0 && (
                  <span
                    className={`absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-red-500 to-rose-600 px-1 text-white font-bold leading-none shadow-md shadow-red-500/30 ${
                      unreadCount > 99 ? "text-[8px]" : unreadCount > 9 ? "text-[9px]" : "text-[10px]"
                    }`}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <aside
          ref={megaMenuRef}
          className="fixed inset-y-0 left-0 z-[60] flex h-dvh w-[300px] max-w-[85vw] flex-col bg-white shadow-2xl animate-[slideInLeft_0.28s_ease-out]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-gray-100 px-5 md:h-20">
            <div className="flex items-center gap-3">
              <Image src="/images/menu.png" alt="" height={36} width={36} />
              <span className="text-lg font-extrabold text-gray-900">Menu</span>
            </div>
            <button
              onClick={() => setIsMenuOpen(false)}
              aria-label="Close menu"
              className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-hidden">
            <div className="space-y-1 p-3 md:p-4">
                {sidebarItems.map((item, index) => {
                  const Icon = item.icon;
                  const handleClick = (e: React.MouseEvent) => {
                    e.stopPropagation();
                    if (item.label === "Logout") {
                      if (item.func) item.func();
                      return;
                    }
                    if (item.label === "Login") {
                      if (item.route) {
                        router.push(item.route);
                        setIsMenuOpen(false);
                      }
                      return;
                    }
                    if (
                      item.route &&
                      guestAccessibleRoutes.includes(item.route.toLowerCase())
                    ) {
                      router.push(item.route);
                      setIsMenuOpen(false);
                      return;
                    }
                      if (item.route) {
                        router.push(item.route);
                        setIsMenuOpen(false);
                      }
                      if (item.func) item.func();
                  };

                  return (
                    <button
                      key={index}
                      onClick={handleClick}
                      className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-xl hover:bg-gray-100 transition-all ${item.isDestructive ? "bg-red-50/50 hover:bg-red-100" : ""
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className={`h-5 w-5 ${item.isDestructive ? "text-red-500" : "text-blue-600"}`}
                        />
                        <span className={`font-semibold text-sm ${item.isDestructive ? "text-red-600" : "text-gray-900"}`}>
                          {item.label}
                        </span>
                      </div>
                      {item.hasArrow && (
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        </aside>
      )}

      {/* Notification Modal */}
      <NotificationModal
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />

      {/* Create Post Type Modal */}
      <CreatePostTypeModal
        isOpen={isPostTypeModalOpen}
        onClose={() => setIsPostTypeModalOpen(false)}
      />
    </>
  );
}
