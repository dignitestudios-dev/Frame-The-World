"use client";

import Image from "next/image";
import { ArrowRight, Layers } from "lucide-react";
import Header from "@/components/global/header";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import SaveModal from "@/components/global/SaveModal";
import { GridCardSkeleton } from "@/components/global/Skeletons";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/lib/apiError";
import { getFeaturedPostsApi, getPostsApi } from "@/services/postApi";
import { getFramesApi } from "@/services/frameApi";
import { usePostStore } from "@/store/PostStore";
import PostByline from "@/components/post/PostByline";
import { getPostCoverUrl, isPostCoverVideo, hasPostMedia, getPostMediaList } from "@/lib/postMedia";

const FEED_PAGE_LIMIT = 10;
const FALLBACK_IMAGE_URL =
  "https://t4.ftcdn.net/jpg/07/91/22/59/360_F_791225927_caRPPH99D6D1iFonkCRmCGzkJPf36QDw.jpg";
const FRAME_COVER_FALLBACK_URL =
  "https://static.vecteezy.com/system/resources/previews/009/007/126/non_2x/document-file-not-found-search-no-result-concept-illustration-flat-design-eps10-modern-graphic-element-for-landing-page-empty-state-ui-infographic-icon-vector.jpg";

function isImageUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  return /\.(jpg|jpeg|png|webp|gif|bmp|svg)$/i.test(url);
}

const SliderFrameCard = React.memo(function SliderFrameCard({
  frame,
  index = 0,
  onClick,
}: {
  frame: any;
  index?: number;
  onClick: () => void;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const coverUrl = isImageUrl(frame.cover?.location)
    ? frame.cover.location
    : FRAME_COVER_FALLBACK_URL;
  const [imgSrc, setImgSrc] = useState(coverUrl);

  useEffect(() => {
    setImgSrc(
      isImageUrl(frame.cover?.location)
        ? frame.cover.location
        : FRAME_COVER_FALLBACK_URL
    );
    setIsLoaded(false);
  }, [frame.cover?.location]);

  return (
    <div
      onClick={onClick}
      className="shrink-0 snap-start min-w-[343px] h-[120px] rounded-3xl bg-gray-900 relative overflow-hidden cursor-pointer shadow transition-transform duration-300 hover:scale-[1.02] active:scale-[0.99] contain-paint transform-gpu"
    >
      {!isLoaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 animate-pulse z-0" />
      )}
      <Image
        src={imgSrc}
        alt={frame.title || "Frame"}
        fill
        sizes="343px"
        priority={index < 2}
        loading={index < 2 ? "eager" : "lazy"}
        decoding="async"
        className={`object-cover transition-all duration-700 ease-out will-change-[filter,opacity,transform] ${
          isLoaded
            ? "opacity-80 blur-0 scale-100"
            : "opacity-0 blur-lg scale-105"
        }`}
        onLoad={() => setIsLoaded(true)}
        onError={() => {
          if (imgSrc !== FRAME_COVER_FALLBACK_URL) {
            setImgSrc(FRAME_COVER_FALLBACK_URL);
          }
        }}
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
      {/* Card Content */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-4">
        <span className="flex w-fit items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
          <Layers className="h-3 w-3" />
          {frame.totalPosts > 99 ? `${frame.totalPosts}+` : frame.totalPosts} photos
        </span>
        <span className="max-w-[230px] truncate text-lg font-bold capitalize text-white drop-shadow-md">
          {frame.title || "Untitled Frame"}
        </span>
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onClick();
        }}
        className="absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/25 shadow-lg backdrop-blur-md transition hover:scale-110 hover:bg-white active:scale-95 [&>svg]:text-white hover:[&>svg]:text-[#0000FE]"
      >
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
});

const FrameGridCard = React.memo(function FrameGridCard({
  frame,
  index = 0,
  onClick,
}: {
  frame: any;
  index?: number;
  onClick: () => void;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const coverUrl = isImageUrl(frame.cover?.location)
    ? frame.cover.location
    : FRAME_COVER_FALLBACK_URL;
  const [imgSrc, setImgSrc] = useState(coverUrl);

  useEffect(() => {
    setImgSrc(
      isImageUrl(frame.cover?.location)
        ? frame.cover.location
        : FRAME_COVER_FALLBACK_URL
    );
    setIsLoaded(false);
  }, [frame.cover?.location]);

  return (
    <div
      onClick={onClick}
      className="group relative h-[254px] w-[254px] cursor-pointer"
      style={{ contentVisibility: "auto", containIntrinsicSize: "254px 254px" }}
    >
      {/* stacked photos peeking out behind the cover */}
      <div className="absolute inset-[14px] -rotate-[7deg] rounded-[34px] bg-cover bg-center opacity-70 shadow-md ring-4 ring-white transition duration-500 group-hover:-rotate-[11deg]" style={{ backgroundImage: `url("${imgSrc}")` }} />
      <div className="absolute inset-[14px] rotate-[5deg] rounded-[34px] bg-cover bg-center opacity-85 shadow-md ring-4 ring-white transition duration-500 group-hover:rotate-[9deg]" style={{ backgroundImage: `url("${imgSrc}")` }} />
      <div className="absolute inset-[10px] overflow-hidden rounded-[34px] bg-gray-200 shadow-[0_14px_30px_rgba(0,0,0,0.3)] ring-4 ring-white transition duration-500 group-hover:-translate-y-1">
        {!isLoaded && <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" />}
        <Image
          src={imgSrc}
          alt={frame.title || "Frame"}
          fill
          sizes="254px"
          priority={index < 4}
          loading={index < 4 ? "eager" : "lazy"}
          decoding="async"
          className={`object-cover transition-all duration-700 ease-out group-hover:scale-[1.07] ${isLoaded ? "opacity-100 blur-0" : "opacity-0 blur-lg"}`}
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            if (imgSrc !== FRAME_COVER_FALLBACK_URL) setImgSrc(FRAME_COVER_FALLBACK_URL);
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-bold text-gray-900 shadow">
          <Layers className="h-3 w-3" />
          {frame.totalPosts > 99 ? `${frame.totalPosts}+` : frame.totalPosts} photos
        </span>
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-white">
          <p className="line-clamp-2 text-[15px] font-bold capitalize leading-tight drop-shadow">{frame.title || "Untitled Frame"}</p>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/25 backdrop-blur-md transition group-hover:bg-white group-hover:text-[#0000FE]">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </div>
  );
});

function FeedLoadingIndicator({ label = "Loading more posts..." }: { label?: string }) {
  return (
    <div className="py-8 flex justify-center items-center">
      <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-white/90 backdrop-blur-md shadow-[0_4px_25px_rgba(0,0,254,0.08)] border border-blue-50 transition-all transform-gpu hover:scale-105">
        <div className="relative flex items-center justify-center w-5 h-5">
          <div className="w-5 h-5 rounded-full border-2 border-blue-100 border-t-[#0000FE] border-r-[#6CACDF] animate-spin" />
          <div className="absolute w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#6CACDF] to-[#0000FE]" />
        </div>
        <span className="text-xs font-semibold tracking-wide bg-gradient-to-r from-[#6CACDF] to-[#0000FE] bg-clip-text text-transparent">
          {label}
        </span>
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#6CACDF] animate-bounce [animation-delay:-0.3s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#3668f5] animate-bounce [animation-delay:-0.15s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#0000FE] animate-bounce" />
        </div>
      </div>
    </div>
  );
}

const getDisplayMediaUrl = (item: any): string => {
  return getPostCoverUrl(item, FALLBACK_IMAGE_URL);
};

const PostGridCard = React.memo(function PostGridCard({
  item,
  index,
  onClick,
}: {
  item: any;
  index: number;
  onClick: () => void;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const isTall = index % 5 === 0 || index % 7 === 0;
  const isVideo = isPostCoverVideo(item);
  const mediaUrl = getDisplayMediaUrl(item);
  const [imgSrc, setImgSrc] = useState(mediaUrl);

  useEffect(() => {
    setImgSrc(getDisplayMediaUrl(item));
    setIsLoaded(false);
  }, [item?.media]);

  const mediaCount = Array.isArray(item?.media)
    ? item.media.length
    : getPostMediaList(item).length;

  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-[28px] bg-gray-100 shadow-[0_8px_24px_rgba(15,23,42,0.18)] ring-1 ring-black/5 hover:shadow-[0_18px_40px_rgba(0,0,254,0.22)] transition duration-300 transform-gpu hover:-translate-y-1 contain-paint ${
        isTall ? "row-span-2" : "row-span-3"
      }`}
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: isTall ? "240px" : "360px",
      }}
    >
      {!isLoaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse z-0" />
      )}
      <Image
        fill
        src={imgSrc}
        alt="Travel"
        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
        priority={index < 4}
        loading={index < 4 ? "eager" : "lazy"}
        decoding="async"
        className={`object-cover transition-all duration-700 ease-out will-change-[filter,opacity,transform] group-hover:scale-[1.06] ${
          isLoaded
            ? "opacity-100 blur-0 scale-100"
            : "opacity-0 blur-lg scale-105"
        }`}
        onLoad={() => setIsLoaded(true)}
        onError={() => {
          if (imgSrc !== FALLBACK_IMAGE_URL) {
            setImgSrc(FALLBACK_IMAGE_URL);
          }
        }}
      />

      <PostByline item={item} />

      {/* Multi-Media Count Badge */}
      {mediaCount > 1 && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold shadow-md pointer-events-none">
          <Layers className="w-3.5 h-3.5" />
          <span>{mediaCount}</span>
        </div>
      )}

      {/* Video Indicator */}
      {isVideo && (
        <div className="absolute bottom-3 right-3 z-10 flex items-center justify-center w-7 h-7 rounded-full bg-black/60 backdrop-blur-md text-white shadow-md">
          <svg className="w-3.5 h-3.5 fill-current ml-0.5" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      )}
    </div>
  );
});

export default function TravelStoryPage() {
  const [activeTab, setActiveTab] = useState<"forYou" | "featured" | "frames">("forYou");
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isDown, setIsDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [isSaveOpen, setIsSaveOpen] = useState(false);

  const isFrames = activeTab === "frames";
  const router = useRouter();
  const { setPostDetails } = usePostStore();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const {
    data: forYouPages,
    isLoading: isForYouLoading,
    isError: isForYouError,
    error: forYouError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["for-you-feed"],
    queryFn: ({ pageParam }) => getPostsApi({ page: pageParam, limit: FEED_PAGE_LIMIT }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    enabled: activeTab === "forYou",
  });

  const {
    data: featuredPages,
    isLoading: isFeaturedLoading,
    isError: isFeaturedError,
    error: featuredError,
    fetchNextPage: fetchFeaturedNextPage,
    hasNextPage: hasFeaturedNextPage,
    isFetchingNextPage: isFetchingFeaturedNextPage,
  } = useInfiniteQuery({
    queryKey: ["featured-feed"],
    queryFn: ({ pageParam }) =>
      getFeaturedPostsApi({ page: pageParam, limit: FEED_PAGE_LIMIT }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    enabled: activeTab === "featured",
  });

  const {
    data: framesPages,
    isLoading: isFramesLoading,
    isError: isFramesError,
    error: framesError,
    fetchNextPage: fetchFramesNextPage,
    hasNextPage: hasFramesNextPage,
    isFetchingNextPage: isFetchingFramesNextPage,
  } = useInfiniteQuery({
    queryKey: ["frames-feed"],
    queryFn: ({ pageParam }) => getFramesApi({ page: pageParam, limit: FEED_PAGE_LIMIT }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage.pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    enabled: true,
  });

  const forYouPosts = useMemo(() => {
    if (!forYouPages?.pages) return [];
    return forYouPages.pages
      .flatMap((page) => page.data)
      .filter((post) => hasPostMedia(post));
  }, [forYouPages]);

  const featuredPosts = useMemo(() => {
    if (!featuredPages?.pages) return [];
    return featuredPages.pages
      .flatMap((page) => page.data)
      .filter((post) => hasPostMedia(post));
  }, [featuredPages]);

  const frameItems = useMemo(() => {
    if (!framesPages?.pages) return [];
    return framesPages.pages
      .flatMap((page) => page.data)
      .filter((frame: any) => (Number(frame?.totalPosts) || 0) > 0);
  }, [framesPages]);

  const topFrameItems = useMemo(() => {
    return [...frameItems].sort((a, b) => (b.totalPosts ?? 0) - (a.totalPosts ?? 0));
  }, [frameItems]);

  const isForYouTab = activeTab === "forYou";
  const isFeaturedTab = activeTab === "featured";
  const isFramesTab = activeTab === "frames";
  const isFeedTab = isForYouTab || isFeaturedTab || isFramesTab;

  const activePosts = isForYouTab ? forYouPosts : isFeaturedTab ? featuredPosts : [];
  const isTabLoading = isForYouTab
    ? isForYouLoading
    : isFeaturedTab
      ? isFeaturedLoading
      : isFramesLoading;
  const isTabError = isForYouTab ? isForYouError : isFeaturedTab ? isFeaturedError : isFramesError;
  const tabError = isForYouTab ? forYouError : isFeaturedTab ? featuredError : framesError;

  useEffect(() => {
    if (!isFeedTab) return;
    if (!loadMoreRef.current) return;

    const hasMore = isForYouTab ? hasNextPage : isFeaturedTab ? hasFeaturedNextPage : hasFramesNextPage;
    const isFetching = isForYouTab
      ? isFetchingNextPage
      : isFeaturedTab
        ? isFetchingFeaturedNextPage
        : isFetchingFramesNextPage;
    const isInitialLoading = isForYouTab
      ? isForYouLoading
      : isFeaturedTab
        ? isFeaturedLoading
        : isFramesLoading;
    const fetchMore = isForYouTab
      ? fetchNextPage
      : isFeaturedTab
        ? fetchFeaturedNextPage
        : fetchFramesNextPage;

    if (!hasMore || isInitialLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting && !isFetching) {
          fetchMore();
        }
      },
      { rootMargin: "300px" }
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [
    fetchFeaturedNextPage,
    fetchFramesNextPage,
    fetchNextPage,
    hasFeaturedNextPage,
    hasFramesNextPage,
    hasNextPage,
    isFeaturedLoading,
    isFeaturedTab,
    isFeedTab,
    isFetchingFramesNextPage,
    isFetchingFeaturedNextPage,
    isFetchingNextPage,
    isForYouLoading,
    isForYouTab,
    isFramesLoading,
    isFramesTab,
  ]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!sliderRef.current) return;
    setIsDown(true);
    setStartX(e.pageX - sliderRef.current.offsetLeft);
    setScrollLeft(sliderRef.current.scrollLeft);
  };

  const handleMouseLeave = () => setIsDown(false);
  const handleMouseUp = () => setIsDown(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDown || !sliderRef.current) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    sliderRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <div className="min-h-screen">
      {/* Sticky Header */}
      <Header
        title="Today’s Travel Story"
        subtitle={`${activePosts?.length || frameItems?.length}+ new memories for you`}
      />

      <div className="px-6 py-4">
        <section
          ref={sliderRef}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
          className="
            flex flex-nowrap gap-4 px-6 pb-4 mb-6
            overflow-x-auto
            cursor-grab active:cursor-grabbing
            overscroll-x-contain
            scroll-smooth
            snap-x snap-mandatory
            select-none
            [&::-webkit-scrollbar]:hidden
            [-ms-overflow-style:none]
            [scrollbar-width:none]
          "
        >
          {isFramesLoading && topFrameItems.length === 0
            ? Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={`frame-slider-skeleton-${index}`}
                  className="
                    shrink-0
                    snap-start
                    min-w-[343px] h-[120px]
                    rounded-3xl
                    bg-gray-200
                    animate-pulse
                    relative overflow-hidden
                    shadow
                  "
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" />
                  <div className="absolute inset-0 p-4 flex flex-col justify-between">
                    <div className="h-7 w-16 rounded-md bg-gray-300/90" />
                    <div className="h-4 w-36 rounded-md bg-gray-300/90" />
                  </div>
                </div>
              ))
            : topFrameItems.length === 0
              ? (
                <div className="min-w-full h-[120px] rounded-3xl bg-gray-100 flex items-center justify-center text-gray-600 font-medium">
                  No frame found
                </div>
              )
              : topFrameItems.slice(0, 5).map((frame, index) => (
                  <SliderFrameCard
                    key={frame._id || index}
                    frame={frame}
                    index={index}
                    onClick={() => router.push(`/frame-detail/${frame._id}`)}
                  />
                ))}
        </section>

        {/* Tabs */}
        <div className="flex justify-center gap-3 mb-8">
          <button
            onClick={() => setActiveTab("forYou")}
            className={`px-6 py-2 rounded-full font-medium shadow transition-all duration-200 ${
              activeTab === "forYou"
                ? "bg-gradient-to-r from-[#6CACDF] to-[#0000FE] text-white scale-105"
                : "bg-gray-200 text-gray-600 hover:bg-gray-300"
            }`}
          >
            For You
          </button>

          <button
            onClick={() => setActiveTab("featured")}
            className={`px-6 py-2 rounded-full font-medium shadow transition-all duration-200 ${
              activeTab === "featured"
                ? "bg-gradient-to-r from-[#6CACDF] to-[#0000FE] text-white scale-105"
                : "bg-gray-200 text-gray-600 hover:bg-gray-300"
            }`}
          >
            Featured
          </button>

          <button
            onClick={() => setActiveTab("frames")}
            className={`px-6 py-2 rounded-full font-medium shadow transition-all duration-200 ${
              activeTab === "frames"
                ? "bg-gradient-to-r from-[#6CACDF] to-[#0000FE] text-white scale-105"
                : "bg-gray-200 text-gray-600 hover:bg-gray-300"
            }`}
          >
            Frames
          </button>
        </div>

        {/* ====== FRAMES GRID (only when Frames clicked) ====== */}
        {isFrames && (
          <div className="max-w-[1400px] mx-auto">
            {isTabLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {Array.from({ length: 10 }).map((_, index) => (
                  <div key={index}>
                    <GridCardSkeleton />
                  </div>
                ))}
              </div>
            ) : isTabError ? (
              <div className="py-10 text-center text-red-600 font-medium">
                {getApiErrorMessage(tabError)}
              </div>
            ) : frameItems.length === 0 ? (
              <div className="min-h-[420px] flex flex-col items-center justify-center text-center">
                <div className="relative h-48 w-48 md:h-56 md:w-56">
                  <Image src="/images/no-found.png" alt="No data found" fill className="object-contain" />
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                  {frameItems.map((frame, i) => (
                    <FrameGridCard
                      key={frame._id || i}
                      frame={frame}
                      index={i}
                      onClick={() => router.push(`/frame-detail/${frame._id}`)}
                    />
                  ))}
                </div>

                <div ref={loadMoreRef} className="h-12" />

                {isFetchingFramesNextPage && (
                  <FeedLoadingIndicator label="Discovering more frames" />
                )}
              </>
            )}
          </div>
        )}

        {/* Masonry Grid (default for other tabs) */}
        {!isFrames && (
          <div className="max-w-[1400px] mx-auto">
            {isTabLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-[120px] gap-6">
                {Array.from({ length: 12 }).map((_, index) => (
                  <div
                    key={index}
                    className={`${index % 5 === 0 || index % 7 === 0 ? "row-span-2" : "row-span-3"}`}
                  >
                    <GridCardSkeleton />
                  </div>
                ))}
              </div>
            ) : isTabError ? (
              <div className="py-10 text-center text-red-600 font-medium">
                {getApiErrorMessage(tabError)}
              </div>
            ) : isFeedTab && activePosts.length === 0 ? (
              <div className="min-h-[420px] flex flex-col items-center justify-center text-center">
                <div className="relative h-48 w-48 md:h-56 md:w-56">
                  <Image src="/images/no-found.png" alt="No data found" fill className="object-contain" />
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-[120px] gap-6 cursor-pointer">
                  {(isFeedTab ? activePosts : Array.from({ length: 20 }).map((_, i) => i)).map(
                    (item, i) => {
                      const post = item as any;
                      const postId = post?._id || post?.id;

                      return (
                        <PostGridCard
                          key={isFeedTab ? postId : i}
                          item={item}
                          index={i}
                          onClick={() => {
                            if (post) {
                              setPostDetails(post);
                              router.push(`/postdetails?id=${postId}`);
                            }
                          }}
                        />
                      );
                    }
                  )}
                </div>

                {isFeedTab && <div ref={loadMoreRef} className="h-12" />}

                {isFeedTab && (isForYouTab ? isFetchingNextPage : isFetchingFeaturedNextPage) && (
                  <FeedLoadingIndicator label="Loading more memories" />
                )}
              </>
            )}
          </div>
        )}
      </div>
      <SaveModal
        isOpen={isSaveOpen}
        onClose={() => setIsSaveOpen(false)}
      />
    </div>
  );
}
