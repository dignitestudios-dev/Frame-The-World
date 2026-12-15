"use client";

import PostByline from "@/components/post/PostByline";
import Image from "next/image";
import { ChevronLeft, Layers } from "lucide-react";
import { useMemo, useState, Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import Header from "@/components/global/header";
import { getSearchPostsApi } from "@/services/postApi";
import { getSearchFramesApi } from "@/services/frameApi";
import { getPostCoverUrl, isPostCoverVideo, getPostMediaList } from "@/lib/postMedia";

type SearchTab = "all" | "images" | "frames";

const FALLBACK_IMAGE_URL =
  "https://t4.ftcdn.net/jpg/07/91/22/59/360_F_791225927_caRPPH99D6D1iFonkCRmCGzkJPf36QDw.jpg";
const FRAME_COVER_FALLBACK_URL =
  "https://static.vecteezy.com/system/resources/previews/009/007/126/non_2x/document-file-not-found-search-no-result-concept-illustration-flat-design-eps10-modern-graphic-element-for-landing-page-empty-state-ui-infographic-icon-vector.jpg";

type ImageResultItem = {
  id: string;
  title: string;
  image: string;
  isVideo?: boolean;
  mediaCount?: number;
};

type FrameResultItem = {
  id: string;
  title: string;
  totalPosts: number;
  image: string;
};

const isImageUrl = (url: string | null | undefined): url is string => {
  if (!url) return false;
  return /\.(jpg|jpeg|png|webp|gif|bmp|svg|jfif)$/i.test(url);
};

function InfiniteScrollTrigger({
  onLoadMore,
  hasMore,
  isLoading,
}: {
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
}) {
  const observerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, isLoading, onLoadMore]);

  if (!hasMore) return null;

  return (
    <div ref={observerRef} className="py-6 flex justify-center w-full">
      {isLoading && <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>}
    </div>
  );
}

function SearchEmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center px-4 py-12 text-center">
      <div className="relative h-48 w-48 md:h-56 md:w-56">
        <Image
          src="/images/no data found.jpg"
          alt=""
          fill
          className="object-contain"
        />
      </div>
      <p className="mt-4 text-base font-medium text-gray-600">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-gray-400">{description}</p>
      ) : null}
    </div>
  );
}

function SearchResultsContent() {
  const router = useRouter();
  const queryParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<SearchTab>("all");

  const latitudeParam = queryParams.get("latitude");
  const longitudeParam = queryParams.get("longitude");
  const categories = queryParams.getAll("categories");

  const latitude = latitudeParam ? Number(latitudeParam) : undefined;
  const longitude = longitudeParam ? Number(longitudeParam) : undefined;
  const hasLatitude = typeof latitude === "number" && Number.isFinite(latitude);
  const hasLongitude = typeof longitude === "number" && Number.isFinite(longitude);
  const sanitizedCategories = categories.filter((item) => item.trim().length > 0);
  const hasCategories = sanitizedCategories.length > 0;
  const hasLocationFilters = hasLatitude && hasLongitude;
  const shouldFetchFilteredResults = hasLocationFilters || hasCategories;

  const {
    data: postsData,
    isLoading: isPostsLoading,
    isError: isPostsError,
    fetchNextPage: fetchNextPosts,
    hasNextPage: hasNextPosts,
    isFetchingNextPage: isFetchingNextPosts,
  } = useInfiniteQuery({
    queryKey: ["search-posts", latitudeParam, longitudeParam, categories.join(",")],
    queryFn: ({ pageParam = 1 }) =>
      getSearchPostsApi({
        limit: 40,
        page: pageParam,
        latitude: hasLocationFilters ? latitude : undefined,
        longitude: hasLocationFilters ? longitude : undefined,
        categories: hasCategories ? sanitizedCategories : undefined,
      }),
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage?.pagination || {};
      if (typeof currentPage === "number" && typeof totalPages === "number") {
        return currentPage < totalPages ? currentPage + 1 : undefined;
      }
      return undefined;
    },
    initialPageParam: 1,
    enabled: shouldFetchFilteredResults,
  });

  const {
    data: framesData,
    isLoading: isFramesLoading,
    isError: isFramesError,
    fetchNextPage: fetchNextFrames,
    hasNextPage: hasNextFrames,
    isFetchingNextPage: isFetchingNextFrames,
  } = useInfiniteQuery({
    queryKey: ["search-frames", latitudeParam, longitudeParam],
    queryFn: ({ pageParam = 1 }) =>
      getSearchFramesApi({
        limit: 40,
        page: pageParam,
        latitude: hasLocationFilters ? latitude : undefined,
        longitude: hasLocationFilters ? longitude : undefined,
      }),
    getNextPageParam: (lastPage) => {
      const { currentPage, totalPages } = lastPage?.pagination || {};
      if (typeof currentPage === "number" && typeof totalPages === "number") {
        return currentPage < totalPages ? currentPage + 1 : undefined;
      }
      return undefined;
    },
    initialPageParam: 1,
    enabled: shouldFetchFilteredResults,
  });

  const imageItems: ImageResultItem[] = useMemo(() => {
    if (!postsData?.pages) return [];
    return postsData.pages.flatMap((page) => {
      if (!Array.isArray(page.data)) return [];
      return page.data.map((post: any) => {
        const isVideo = isPostCoverVideo(post);
        const mediaLoc = getPostCoverUrl(post, FALLBACK_IMAGE_URL);
        const mediaCount = Array.isArray(post?.media)
          ? post.media.length
          : getPostMediaList(post).length;

        return {
          id: post._id,
          title: post.caption || "Post",
          image: mediaLoc,
          isVideo,
          mediaCount,
        };
      }).filter((item: any) => !!item.id);
    });
  }, [postsData]);

  const frameItems: FrameResultItem[] = useMemo(() => {
    if (!framesData?.pages) return [];
    return framesData.pages.flatMap((page) => {
      if (!Array.isArray(page.data)) return [];
      return page.data.map((frame: any) => ({
        id: frame._id,
        title: frame.title || "Untitled Frame",
        totalPosts: frame.totalPosts ?? 0,
        image: isImageUrl(frame.cover?.location) ? frame.cover?.location : FRAME_COVER_FALLBACK_URL,
      }));
    });
  }, [framesData]);

  const filteredItems = useMemo<(ImageResultItem | FrameResultItem)[]>(() => {
    if (activeTab === "all") return [];
    return activeTab === "frames" ? frameItems : imageItems;
  }, [activeTab, frameItems, imageItems]);

  const renderImageGrid = (items: ImageResultItem[]) => (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((item, index) => {
        const isSmall = index % 5 === 0 || index % 7 === 0;
        return (
          <div
            key={item.id}
            onClick={() => router.push(`/postdetails?id=${item.id}`)}
            className={`relative overflow-hidden rounded-[28px] ${isSmall ? "aspect-square" : "aspect-[3/4]"
              } cursor-pointer`}
          >
            <Image
              src={item.image}
              alt={item.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
            />
            <div className="absolute inset-0 bg-black/10" />
            <PostByline item={{ _id: item.id, location: (item as any).location }} compact />

            {/* Multi-Media Count Badge */}
            {typeof item.mediaCount === "number" && item.mediaCount > 1 && (
              <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold shadow-md pointer-events-none">
                <Layers className="w-3.5 h-3.5" />
                <span>{item.mediaCount}</span>
              </div>
            )}

            {item.isVideo && (
              <div className="absolute bottom-3 right-3 z-10 flex items-center justify-center w-7 h-7 rounded-full bg-black/60 backdrop-blur-md text-white shadow-md">
                <svg className="w-3.5 h-3.5 fill-current ml-0.5" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const renderFrameGrid = (items: FrameResultItem[]) => (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((item) => (
        <div
          key={item.id}
          onClick={() => router.push(`/frame-detail/${item.id}`)}
          className="relative overflow-hidden cursor-pointer rounded-[49.26px] aspect-square"
        >
          <Image
            src={item.image}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
            className="object-cover"
          />

          <div className="absolute inset-6 rounded-[40px] border-4 border-black/40 overflow-hidden">
            <Image
              src={item.image}
              alt={`${item.title} inner`}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
              className="object-cover opacity-90"
            />
          </div>

          <div className="absolute inset-0 rounded-[49.26px] shadow-[inset_0_0_0_8px_rgba(0,0,0,0.35)]" />

          <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
            <div className="relative w-[70%] h-[70%] rounded-[30px] overflow-hidden border border-white/20">
              <Image
                src={item.image}
                alt={`${item.title} preview`}
                fill
                sizes="(max-width: 768px) 35vw, 15vw"
                className="object-cover opacity-80"
              />
            </div>
          </div>

          <div className="absolute inset-0 flex pt-[56%] flex-col items-center text-white bg-[#00000056]">
            <div className="text-2xl font-bold">{item.totalPosts}+</div>
            <div className="text-xs mt-1 px-3 text-center">{item.title}</div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Header />

      <main className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-[3em] md:px-8">
        <div className="relative mb-6 flex items-center justify-center">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm"
          >
            <ChevronLeft className="h-6 w-6 text-black" />
          </button>
          <h1 className="text-3xl font-bold text-black">Search Result</h1>
        </div>

        <div className="mb-6 flex items-center justify-start gap-3">
          {(
            [
              { key: "all", label: "all" },
              { key: "images", label: "posts" },
              { key: "frames", label: "frames" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full px-7 py-3 text-base capitalize transition ${activeTab === tab.key
                ? "bg-gradient-to-br from-[#6CACDF] to-[#0000FE] font-semibold text-white"
                : "bg-black/20 text-white"
                }`}
            >
              {tab.label}
            </button>
          ))}


        </div>

        <div 
          className={activeTab === "all" ? "space-y-8" : "h-[68vh] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden"} 
          style={activeTab !== "all" ? { scrollbarWidth: 'none', msOverflowStyle: 'none' } : undefined}
        >
          {!shouldFetchFilteredResults && (
            <div className="py-6 text-center font-medium text-gray-600">
              Please select location or categories to see filtered results.
            </div>
          )}



          {shouldFetchFilteredResults && activeTab === "all" ? (
            <div className="space-y-8">
              <section className="rounded-2xl bg-white/50 p-6">
                <div className="flex justify-between items-center pb-[1em]">
                  <h2 className="mb-4 text-[1.4em] font-bold text-black">Posts</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("images")}
                    className="text-blue-600 font-bold"
                  >
                    See All
                  </button>
                </div>
                <div className="h-[70vh] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {isPostsLoading ? (
                    <p className="text-sm text-gray-600">Loading images...</p>
                  ) : imageItems.length === 0 ? (
                    <SearchEmptyState
                      title="No Images Found"
                      description="Try a different location or category to find more posts."
                    />
                  ) : (
                    <>
                      {renderImageGrid(imageItems)}
                      <InfiniteScrollTrigger
                        hasMore={!!hasNextPosts}
                        isLoading={isFetchingNextPosts}
                        onLoadMore={fetchNextPosts}
                      />
                    </>
                  )}
                </div>
              </section>

              <section className="rounded-2xl bg-white/50 p-6">
                <div className="flex justify-between items-center pb-[1em]">
                  <h2 className="mb-4 text-[1.4em] font-bold text-black">Frames</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("frames")}
                    className="text-blue-600 font-bold"
                  >
                    See All
                  </button>
                </div>
                <div className="h-[70vh] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {isFramesLoading ? (
                    <p className="text-sm text-gray-600">Loading frames...</p>
                  ) : frameItems.length === 0 ? (
                    <SearchEmptyState
                      title="No Frames Found"
                      description="Try searching with a different location."
                    />
                  ) : (
                    <>
                      {renderFrameGrid(frameItems)}
                      <InfiniteScrollTrigger
                        hasMore={!!hasNextFrames}
                        isLoading={isFetchingNextFrames}
                        onLoadMore={fetchNextFrames}
                      />
                    </>
                  )}
                </div>
              </section>
            </div>
          ) : shouldFetchFilteredResults ? (
            <>
              {activeTab === "frames" ? (
                isFramesLoading ? (
                  <p className="text-sm text-gray-600">Loading frames...</p>
                ) : frameItems.length === 0 ? (
                  <SearchEmptyState
                    title="No Frames Found"
                    description="Try searching with a different location."
                  />
                ) : (
                  <>
                    {renderFrameGrid(filteredItems as FrameResultItem[])}
                    <InfiniteScrollTrigger
                      hasMore={!!hasNextFrames}
                      isLoading={isFetchingNextFrames}
                      onLoadMore={fetchNextFrames}
                    />
                  </>
                )
              ) : isPostsLoading ? (
                <p className="text-sm text-gray-600">Loading images...</p>
              ) : imageItems.length === 0 ? (
                <SearchEmptyState
                  title="No Images Found"
                  description="Try a different location or category to find more posts."
                />
              ) : (
                <>
                  {renderImageGrid(filteredItems as ImageResultItem[])}
                  <InfiniteScrollTrigger
                    hasMore={!!hasNextPosts}
                    isLoading={isFetchingNextPosts}
                    onLoadMore={fetchNextPosts}
                  />
                </>
              )}
            </>
          ) : null}
        </div>
      </main>
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    }>
      <SearchResultsContent />
    </Suspense>
  );
}
