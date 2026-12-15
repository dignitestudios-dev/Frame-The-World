import { hashString, pick, seededRandom } from "@/lib/mock";

export type CommentAuthor = {
  id: string;
  name: string;
  agency: string;
};

export type CommentReply = {
  id: string;
  author: CommentAuthor;
  text: string;
  createdAt: string;
  likes: number;
  likedByMe: boolean;
  mine: boolean;
};

export type PostComment = CommentReply & {
  replies: CommentReply[];
  edited?: boolean;
};

const AUTHORS: CommentAuthor[] = [
  { id: "u_amelia", name: "Amelia Hart", agency: "Hart & Co. Journeys" },
  { id: "u_diego", name: "Diego Ramirez", agency: "Costa Verde Travel" },
  { id: "u_priya", name: "Priya Nair", agency: "Saffron Routes" },
  { id: "u_marcus", name: "Marcus Webb", agency: "Webb Luxury Escapes" },
  { id: "u_sofia", name: "Sofia Rossi", agency: "Bella Viaggi" },
  { id: "u_kenji", name: "Kenji Watanabe", agency: "Horizon Asia Tours" },
  { id: "u_layla", name: "Layla Haddad", agency: "Sands & Seas Travel" },
  { id: "u_noah", name: "Noah Fischer", agency: "Alpine Atelier" },
  { id: "u_grace", name: "Grace Okafor", agency: "Meridian Getaways" },
  { id: "u_lucas", name: "Lucas Moreau", agency: "Maison Voyage" },
];

const TOP_LEVEL = [
  "This is exactly the kind of shot my clients ask for. Saving it for my next pitch.",
  "The light here is unreal. Was this golden hour?",
  "Just booked a family of four here for May. Photos like this make the sale.",
  "Stayed nearby last spring, and it looks even better in person. Great catch.",
  "Love the composition. So clean, and no people in frame.",
  "Adding this to my Santorini frame right away.",
  "Does anyone know the best month to visit? My clients want fewer crowds.",
  "Perfect for a Stories template. Thank you for sharing this!",
  "This is why I joined FTW. Real photos from real advisors.",
  "Colors are stunning. Did you edit the sky at all?",
  "Sharing this with my honeymoon couple. They will lose it.",
  "Bookmarked for our next group departure.",
  "Crisp and current. Much better than the stock options out there.",
  "Anyone have a hotel recommendation close to this spot?",
  "That water! I need to take a client here this year.",
  "The framing leaves room for text. Perfect for a marketing creative.",
];

const REPLIES = [
  "Agreed, it works great for a client proposal.",
  "Golden hour, no filter. Thanks for asking!",
  "Late September is quiet and still warm.",
  "Happy to share the property name over DM.",
  "Same here, my clients loved it.",
  "Great question. I would love to know too.",
  "Thank you! It was a very early morning.",
  "Yes, add it to a frame. It looks even better in a set.",
];

export function seedComments(postId: string): PostComment[] {
  const rand = seededRandom(`comments:${postId}`);
  const count = 3 + Math.floor(rand() * 6);
  const now = Date.now();
  const comments: PostComment[] = [];

  for (let i = 0; i < count; i++) {
    const author = pick(rand, AUTHORS);
    const ageMinutes = 20 + Math.floor(rand() * 60 * 24 * 14);
    const createdAt = new Date(now - ageMinutes * 60_000).toISOString();
    const replyCount = rand() > 0.55 ? 1 + Math.floor(rand() * 2) : 0;
    const replies: CommentReply[] = [];

    for (let r = 0; r < replyCount; r++) {
      const replier = pick(rand, AUTHORS.filter((a) => a.id !== author.id));
      replies.push({
        id: `seed_${hashString(`${postId}${i}${r}`)}`,
        author: replier,
        text: pick(rand, REPLIES),
        createdAt: new Date(
          now - Math.max(2, ageMinutes - 10 - r * 15) * 60_000,
        ).toISOString(),
        likes: Math.floor(rand() * 6),
        likedByMe: false,
        mine: false,
      });
    }

    comments.push({
      id: `seed_${hashString(`${postId}${i}`)}`,
      author,
      text: TOP_LEVEL[Math.floor(rand() * TOP_LEVEL.length)],
      createdAt,
      likes: Math.floor(rand() * 38),
      likedByMe: false,
      mine: false,
      replies,
    });
  }

  // De-duplicate identical texts, newest first
  const seen = new Set<string>();
  return comments
    .filter((c) => (seen.has(c.text) ? false : (seen.add(c.text), true)))
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}
