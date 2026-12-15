"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, MoreHorizontal, Pencil, Trash2, Flag, CornerDownRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/mock";
import { initials } from "@/lib/postHelpers";
import { useCommentsStore } from "@/store/commentsStore";
import { useAuthStore } from "@/store/authStore";
import { useAccessControl } from "@/providers/AccessControlProvider";
import type { CommentAuthor, CommentReply, PostComment } from "@/mocks/comments";

// Real portraits (randomuser.me public samples) keyed by commenter; initials if one fails to load.
const PORTRAITS: Record<string, string> = {
  "Amelia Hart": "women/44", "Diego Ramirez": "men/32", "Priya Nair": "women/79", "Marcus Webb": "men/75",
  "Sofia Rossi": "women/65", "Kenji Watanabe": "men/46", "Layla Haddad": "women/90", "Noah Fischer": "men/12",
  "Grace Okafor": "women/33", "Lucas Moreau": "men/54",
};
const FALLBACK_PORTRAITS = ["women/21", "men/41", "women/56", "men/67", "women/12", "men/85"];

function portraitFor(name: string) {
  const key = PORTRAITS[name] ?? FALLBACK_PORTRAITS[(name.charCodeAt(0) + name.length) % FALLBACK_PORTRAITS.length];
  return `https://randomuser.me/api/portraits/${key}.jpg`;
}

function Avatar({ name, size = 32, src }: { name: string; size?: number; src?: string }) {
  const [failed, setFailed] = useState(false);
  const url = src ?? (name === "You" ? undefined : portraitFor(name));
  if (url && !failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <div className="flex shrink-0 items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-600" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials(name)}
    </div>
  );
}

type RowProps = {
  postId: string;
  item: CommentReply;
  isReply?: boolean;
  onReply?: () => void;
};

function CommentRow({ postId, item, isReply, onReply }: RowProps) {
  const { toggleLike, deleteComment, editComment, markReported, reportedIds } = useCommentsStore();
  const { executeWithCheck } = useAccessControl();
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.text);
  const reported = !!reportedIds[item.id];

  return (
    <div className="group flex gap-3">
      <Avatar name={item.author.name} size={isReply ? 28 : 38} />
      <div className="min-w-0 flex-1">
        {editing ? (
          <div className="space-y-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400"
            />
            <div className="flex gap-2 text-xs font-semibold">
              <button
                className="text-[#0000FE]"
                onClick={() => {
                  if (draft.trim()) editComment(postId, item.id, draft.trim());
                  setEditing(false);
                }}
              >
                Save
              </button>
              <button className="text-gray-500" onClick={() => { setDraft(item.text); setEditing(false); }}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[14px] leading-snug text-gray-900">
            <span className="mr-1.5 font-semibold">{item.author.name}</span>
            {!isReply && item.author.agency && <span className="mr-1.5 text-[11px] text-gray-400">{item.author.agency}</span>}
            <br />
            <span className="text-gray-800">{item.text}</span>
            {"edited" in item && (item as PostComment).edited && (
              <span className="ml-1 text-xs text-gray-400">(edited)</span>
            )}
          </p>
        )}
        {!editing && (
          <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
            <span>{timeAgo(item.createdAt)}</span>
            {item.likes > 0 && (
              <span className="font-semibold">
                {item.likes} {item.likes === 1 ? "like" : "likes"}
              </span>
            )}
            {onReply && (
              <button className="font-semibold hover:text-gray-800" onClick={onReply}>
                Reply
              </button>
            )}
            <div className="relative">
              <button
                aria-label="Comment options"
                onClick={() => setMenu((m) => !m)}
                className="opacity-0 transition group-hover:opacity-100 focus:opacity-100 md:opacity-0"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {menu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                  <div className="absolute left-0 top-5 z-20 w-36 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-lg">
                    {item.mine ? (
                      <>
                        <button
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-gray-50"
                          onClick={() => { setMenu(false); setEditing(true); }}
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-red-600 hover:bg-gray-50"
                          onClick={() => { setMenu(false); deleteComment(postId, item.id); }}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </>
                    ) : (
                      <button
                        disabled={reported}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-gray-50 disabled:text-gray-400"
                        onClick={() => { setMenu(false); markReported(item.id); }}
                      >
                        <Flag className="h-3.5 w-3.5" /> {reported ? "Reported" : "Report"}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <button
        aria-label="Like comment"
        onClick={() => executeWithCheck(() => toggleLike(postId, item.id), { isPendingAllowed: true })}
        className="mt-0.5 h-fit shrink-0 p-1"
      >
        <Heart
          className={cn("h-3.5 w-3.5 transition", item.likedByMe ? "fill-rose-500 text-rose-500" : "text-gray-400")}
        />
      </button>
    </div>
  );
}

export default function CommentsPanel({
  postId,
  className,
  autoFocusInput,
}: {
  postId: string;
  className?: string;
  autoFocusInput?: boolean;
}) {
  const { byPost, ensure, addComment, addReply } = useCommentsStore();
  const { user } = useAuthStore();
  const { executeWithCheck } = useAccessControl();
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<PostComment | null>(null);
  const [sort, setSort] = useState<"new" | "top">("new");
  const [openThreads, setOpenThreads] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ensure(postId);
  }, [postId, ensure]);

  const comments = byPost[postId];

  const sorted = useMemo(() => {
    const list = [...(comments ?? [])];
    return sort === "top"
      ? list.sort((a, b) => b.likes - a.likes)
      : list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [comments, sort]);

  const total = (comments ?? []).reduce((n, c) => n + 1 + c.replies.length, 0);

  const me: CommentAuthor = {
    id: (user as any)?._id || "me",
    name: (user as any)?.name || "You",
    agency: (user as any)?.agencyName || "",
  };

  const submit = () => {
    const value = text.trim();
    if (!value) return;
    executeWithCheck(
      () => {
        if (replyTo) { addReply(postId, replyTo.id, me, value); setOpenThreads((o) => ({ ...o, [replyTo.id]: true })); }
        else addComment(postId, me, value);
        setText("");
        setReplyTo(null);
      },
      { isPendingAllowed: true },
    );
  };

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex items-center justify-between border-b border-gray-100 px-4 pb-2.5 pt-1">
        <h3 className="text-[15px] font-bold text-gray-900">
          Comments <span className="font-normal text-gray-400">{total}</span>
        </h3>
        <div className="flex gap-3 text-xs font-semibold">
          {(["new", "top"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setSort(k)}
              className={cn(
                "transition",
                sort === k ? "text-gray-900" : "text-gray-400 hover:text-gray-600",
              )}
            >
              {k === "new" ? "Newest" : "Top"}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
        {sorted.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-400">
            No comments yet. Start the conversation.
          </p>
        )}
        {sorted.map((c) => (
          <div key={c.id} className="space-y-3">
            <CommentRow
              postId={postId}
              item={c}
              onReply={() => {
                setReplyTo(c);
                inputRef.current?.focus();
              }}
            />
            {c.replies.length > 0 && (
              <div className="ml-[50px]">
                <button
                  className="mb-2 flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-800"
                  onClick={() => setOpenThreads((o) => ({ ...o, [c.id]: !o[c.id] }))}
                >
                  <span className="h-px w-6 bg-gray-300" />
                  {openThreads[c.id] ? "Hide replies" : `View ${c.replies.length} ${c.replies.length === 1 ? "reply" : "replies"}`}
                </button>
                {openThreads[c.id] && (
                  <div className="space-y-3">
                    {c.replies.map((r) => (
                      <CommentRow key={r.id} postId={postId} item={r} isReply />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-b-[28px] border-t border-gray-100 bg-white px-3 py-3">
        {replyTo && (
          <div className="mb-2 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-1.5 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <CornerDownRight className="h-3.5 w-3.5" />
              Replying to <b className="text-gray-700">{replyTo.author.name}</b>
            </span>
            <button onClick={() => setReplyTo(null)} className="font-semibold">
              Cancel
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Avatar name={me.name} size={34} src={(user as any)?.profileImage?.location} />
          <input
            ref={inputRef}
            autoFocus={autoFocusInput}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            maxLength={500}
            placeholder={replyTo ? "Write a reply…" : "Add a comment…"}
            className="h-10 min-w-0 flex-1 rounded-full border border-gray-200 bg-white px-4 text-sm outline-none placeholder:text-gray-400 focus:border-gray-400"
          />
          <button
            aria-label="Post comment"
            onClick={submit}
            disabled={!text.trim()}
            className="px-2 text-sm font-semibold text-[#0000FE] transition disabled:text-gray-300"
          >
            Post
          </button>
        </div>
      </div>
    </div>
  );
}
