// The feed returns loosely-typed posts. These helpers normalise the fields the
// new viewer / studio / sharing features need.

export const FALLBACK_IMAGE =
  "https://t4.ftcdn.net/jpg/07/91/22/59/360_F_791225927_caRPPH99D6D1iFonkCRmCGzkJPf36QDw.jpg";

export type NormalizedPost = {
  id: string;
  image: string;
  caption: string;
  location: string;
  categories: string[];
  authorId: string;
  authorName: string;
  authorAvatar: string | null;
  upvotes: number;
  downloads: number;
  isUpvoted: boolean;
  createdAt: string | null;
  raw: any;
};

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export function normalizePost(post: any): NormalizedPost {
  const owner = post?.user || post?.userId || post?.createdBy || post?.author || {};
  const ownerObj = typeof owner === "string" ? { _id: owner } : owner;
  const avatar =
    ownerObj?.profilePicture?.location ||
    (typeof ownerObj?.profilePicture === "string" ? ownerObj.profilePicture : null);

  const cats: string[] = Array.isArray(post?.categories)
    ? post.categories
        .map((c: any) => (typeof c === "string" ? c : c?.name || c?.title || ""))
        .filter(Boolean)
    : [];

  return {
    id: post?._id || post?.id || "",
    image: post?.media?.location || post?.image || FALLBACK_IMAGE,
    caption: post?.caption || "",
    location: post?.location || post?.media?.address || "",
    categories: cats,
    authorId: ownerObj?._id || ownerObj?.id || "",
    authorName: ownerObj?.name || "Travel Advisor",
    authorAvatar: avatar,
    upvotes: num(post?.upvotes ?? post?.upvoteCount),
    downloads: num(post?.downloads),
    isUpvoted: Boolean(post?.isUpvoted ?? post?.upvoted),
    createdAt: post?.createdAt || null,
    raw: post,
  };
}

export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "FT"
  );
}
