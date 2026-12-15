import { create } from "zustand";
import { persist } from "zustand/middleware";
import { uid } from "@/lib/mock";
import {
  seedComments,
  type CommentAuthor,
  type CommentReply,
  type PostComment,
} from "@/mocks/comments";

type CommentsState = {
  byPost: Record<string, PostComment[]>;
  reportedIds: Record<string, true>;
  ensure: (postId: string) => void;
  addComment: (postId: string, author: CommentAuthor, text: string) => void;
  addReply: (postId: string, commentId: string, author: CommentAuthor, text: string) => void;
  editComment: (postId: string, commentId: string, text: string) => void;
  deleteComment: (postId: string, commentId: string) => void;
  toggleLike: (postId: string, commentId: string) => void;
  markReported: (commentId: string) => void;
};

const mapComment = (
  list: PostComment[],
  commentId: string,
  fn: (c: PostComment | CommentReply) => PostComment | CommentReply,
): PostComment[] =>
  list.map((c) => {
    if (c.id === commentId) return fn(c) as PostComment;
    if (c.replies.some((r) => r.id === commentId)) {
      return {
        ...c,
        replies: c.replies.map((r) => (r.id === commentId ? (fn(r) as CommentReply) : r)),
      };
    }
    return c;
  });

export const useCommentsStore = create<CommentsState>()(
  persist(
    (set, get) => ({
      byPost: {},
      reportedIds: {},

      ensure: (postId) => {
        if (get().byPost[postId]) return;
        set((s) => ({ byPost: { ...s.byPost, [postId]: seedComments(postId) } }));
      },

      addComment: (postId, author, text) =>
        set((s) => ({
          byPost: {
            ...s.byPost,
            [postId]: [
              {
                id: uid("c"),
                author,
                text,
                createdAt: new Date().toISOString(),
                likes: 0,
                likedByMe: false,
                mine: true,
                replies: [],
              },
              ...(s.byPost[postId] ?? []),
            ],
          },
        })),

      addReply: (postId, commentId, author, text) =>
        set((s) => ({
          byPost: {
            ...s.byPost,
            [postId]: (s.byPost[postId] ?? []).map((c) =>
              c.id === commentId
                ? {
                    ...c,
                    replies: [
                      ...c.replies,
                      {
                        id: uid("r"),
                        author,
                        text,
                        createdAt: new Date().toISOString(),
                        likes: 0,
                        likedByMe: false,
                        mine: true,
                      },
                    ],
                  }
                : c,
            ),
          },
        })),

      editComment: (postId, commentId, text) =>
        set((s) => ({
          byPost: {
            ...s.byPost,
            [postId]: mapComment(s.byPost[postId] ?? [], commentId, (c) => ({
              ...c,
              text,
              edited: true,
            })),
          },
        })),

      deleteComment: (postId, commentId) =>
        set((s) => ({
          byPost: {
            ...s.byPost,
            [postId]: (s.byPost[postId] ?? [])
              .filter((c) => c.id !== commentId)
              .map((c) => ({ ...c, replies: c.replies.filter((r) => r.id !== commentId) })),
          },
        })),

      toggleLike: (postId, commentId) =>
        set((s) => ({
          byPost: {
            ...s.byPost,
            [postId]: mapComment(s.byPost[postId] ?? [], commentId, (c) => ({
              ...c,
              likedByMe: !c.likedByMe,
              likes: c.likes + (c.likedByMe ? -1 : 1),
            })),
          },
        })),

      markReported: (commentId) =>
        set((s) => ({ reportedIds: { ...s.reportedIds, [commentId]: true } })),
    }),
    { name: "ftw-comments" },
  ),
);
