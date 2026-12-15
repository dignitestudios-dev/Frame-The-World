export type HelpArticle = {
  id: string;
  title: string;
  keywords: string[];
  /** route prefixes (lowercase) where this article is especially relevant */
  contexts: string[];
  intro: string;
  steps: string[];
  tip?: string;
  link?: { label: string; href: string };
};

export const HELP_ARTICLES: HelpArticle[] = [
  {
    id: "verify-credentials",
    title: "Get verified with IATA or CLIA",
    keywords: ["verify", "verification", "iata", "clia", "credentials", "verified agent", "approved", "pending", "rejected", "identity"],
    contexts: ["/verify-credentials", "/profile", "/settings"],
    intro: "Verification is how FTW keeps the community made up of real travel advisors.",
    steps: [
      "Open Verify Credentials (it appears after onboarding, or in Settings → Account).",
      "Enter either your IATA number or your CLIA number. Enter one, not both. Numbers only, up to 8 digits.",
      "Submit. Your status changes to Pending while an admin reviews it by hand.",
      "When approved you become a Verified Agent. If it is rejected, update the number and resubmit.",
    ],
    tip: "While you are Pending you can browse, but creating and downloading content is paused until approval.",
    link: { label: "Open Settings", href: "/settings" },
  },
  {
    id: "create-post",
    title: "Upload a photo (create a post)",
    keywords: ["upload", "create post", "new post", "add photo", "share photo", "post a photo", "publish"],
    contexts: ["/createdpost", "/home"],
    intro: "Every post is one verified photo with a caption and one or more categories.",
    steps: [
      "Tap Create Post in the bar at the bottom of the screen.",
      "Pick a photo from your device (max 15 MB) or import one from Personal Storage.",
      "Write a caption and choose at least one category.",
      "Submit. FTW runs three automatic checks: human detection, editing detection and AI-generated detection.",
      "When all three pass, your post goes live in the feed.",
    ],
    tip: "Need a caption fast? Open the AI Content Generator and paste the result in.",
    link: { label: "Create a post", href: "/Createdpost" },
  },
  {
    id: "photo-checks",
    title: "Why was my photo rejected?",
    keywords: ["rejected", "failed", "blocked", "ai generated", "edited", "manipulated", "detection", "not allowed", "why rejected", "checks"],
    contexts: ["/createdpost"],
    intro: "Photos must be authentic, so FTW screens each upload automatically.",
    steps: [
      "Human detected: photos with people can't be posted as they are. Choose Remove Human to let the AI tool clean the photo, then confirm.",
      "Editing detected: heavy edits or composites are rejected. Upload the original, lightly adjusted.",
      "AI-generated detected: generated images aren't allowed. Use a real photo you took.",
      "Fix the issue and upload again. Rejected attempts do not count toward trial limits.",
    ],
    link: { label: "Try Remove Human", href: "/Createdpost" },
  },
  {
    id: "remove-human",
    title: "Remove people from a photo",
    keywords: ["remove human", "remove people", "person in photo", "people", "human detected", "ai tool"],
    contexts: ["/createdpost", "/remove-human"],
    intro: "If a person is detected, FTW offers an AI tool that removes them for you.",
    steps: [
      "When the checks flag a person, choose Remove Human.",
      "Wait while the cleaned version is generated.",
      "Review the result. Confirm to use it, or go back and upload another photo.",
    ],
  },
  {
    id: "frames",
    title: "Create and manage Frames",
    keywords: ["frame", "frames", "collection", "gallery", "create frame", "public frame", "private frame", "cover"],
    contexts: ["/createframes", "/frame-detail", "/profile", "/home"],
    intro: "A Frame is a themed collection of posts, like a gallery for beaches or mountains.",
    steps: [
      "Tap Create Frames in the bar at the bottom of the screen.",
      "Add a cover image, title and location, and choose Public or Private.",
      "Create it, then open the Frame and add posts to it.",
      "Edit or delete it anytime from the Frame's menu.",
    ],
    tip: "Private Frames are only visible to you. Use Client Boards to share one with a client.",
    link: { label: "Create a Frame", href: "/CreateFrames" },
  },
  {
    id: "personal-storage",
    title: "Use Personal Storage (My Space)",
    keywords: ["storage", "personal storage", "my space", "folder", "folders", "save before posting", "organize"],
    contexts: ["/createpersonalstorage", "/personal-storage", "/profile"],
    intro: "Personal Storage holds your private folders of images, before or after posting.",
    steps: [
      "Tap Create Personal Storage in the bar at the bottom of the screen.",
      "Upload images into it. They stay private.",
      "To post one, start a new post and use Import from folder.",
      "You can also move an existing post into a folder from its menu.",
    ],
  },
  {
    id: "upvote",
    title: "Upvote a photo",
    keywords: ["upvote", "like", "double tap", "heart", "vote", "appreciate"],
    contexts: ["/home", "/postdetails"],
    intro: "Upvotes show appreciation and feed the Leaderboard.",
    steps: [
      "Open any photo and double-tap it, or press the upvote arrow beneath it.",
      "A burst animation confirms it, and the count updates.",
      "Press the arrow again to remove your upvote. Double-tapping never removes one.",
    ],
  },
  {
    id: "download",
    title: "Download photos",
    keywords: ["download", "save image", "save photo", "export photo", "get photo"],
    contexts: ["/postdetails", "/home"],
    intro: "Download any verified photo for pitches and social posts.",
    steps: [
      "Open the photo's details.",
      "Press Download.",
      "Trial accounts can download 3 photos. Subscribers have no limit.",
    ],
    link: { label: "See plans", href: "/settings" },
  },
  {
    id: "trial",
    title: "How the free trial works",
    keywords: ["trial", "free trial", "limit", "limits", "3 posts", "3 downloads", "trial limit"],
    contexts: ["/subscription", "/settings"],
    intro: "The free trial lets you try FTW with a few hard limits.",
    steps: [
      "A trial includes 3 post creations and 3 downloads.",
      "When you reach a limit, you will see a prompt to subscribe.",
      "Pick a plan in Settings → Subscription to remove the limits.",
    ],
  },
  {
    id: "subscription",
    title: "Subscribe or change my plan",
    keywords: ["subscribe", "subscription", "plan", "billing", "pay", "price", "upgrade", "promo", "promo code", "cancel", "stripe"],
    contexts: ["/subscription", "/review-plan", "/settings"],
    intro: "Subscriptions unlock gated actions like uploading, downloading and the Studio.",
    steps: [
      "Open Settings → Subscription.",
      "Choose a plan and review it.",
      "Enter a promo code if you have one, then continue to the secure checkout.",
      "Your access updates right after payment.",
    ],
    tip: "Without a subscription or trial you can still browse, but gated actions are blocked.",
    link: { label: "Open Settings", href: "/settings" },
  },
  {
    id: "studio-start",
    title: "Create a marketing creative in the Studio",
    keywords: ["studio", "marketing", "creative", "template", "design", "instagram", "story", "facebook", "whatsapp", "canva", "branded"],
    contexts: ["/studio"],
    intro: "The Marketing Studio turns any photo into a branded, ready-to-post design.",
    steps: [
      "Choose a photo: one of yours, one from the community, or one from your device.",
      "Pick a template. Filter by category like Instagram Posts, Stories or Promotions.",
      "Customize the headline, colors, layout and logo. The preview updates live.",
      "Generate a caption for your platform and edit it.",
      "Download the PNG, or schedule it for later.",
    ],
    link: { label: "Open the Studio", href: "/studio" },
  },
  {
    id: "brand-kit",
    title: "Set up my Brand Kit (logo and contact info)",
    keywords: ["brand", "brand kit", "logo", "agency", "contact", "colors", "branding", "agency name"],
    contexts: ["/brand", "/studio", "/proposal"],
    intro: "Your Brand Kit is saved once and applied to every creative, proposal and client board.",
    steps: [
      "Open the menu (top-left) and choose Brand Kit.",
      "Upload your logo and enter your agency name, phone, email, website and handle.",
      "Choose your brand colors.",
      "Save. The Studio, proposals and client boards now use these details automatically.",
    ],
    link: { label: "Open Brand Kit", href: "/brand" },
  },
  {
    id: "one-tap-kit",
    title: "Export a photo or Frame in every social size",
    keywords: ["one tap", "marketing kit", "all sizes", "every size", "bulk", "export all", "zip", "dimensions"],
    contexts: ["/studio", "/postdetails", "/frame-detail"],
    intro: "The Marketing Kit exports one photo in all the major social formats at once.",
    steps: [
      "Open a photo and press Create marketing kit, or open Marketing Studio from the menu (top-left).",
      "Choose a template style on the Template step.",
      "On the last step, press Export all sizes.",
      "You get a ZIP with Instagram post, Story, Facebook post, WhatsApp Status and more.",
    ],
  },
  {
    id: "captions",
    title: "Generate captions and hashtags",
    keywords: ["caption", "captions", "hashtag", "hashtags", "ai caption", "write caption", "copy", "tone"],
    contexts: ["/studio", "/aigenerator", "/createdpost"],
    intro: "FTW can write platform-ready captions from your photo.",
    steps: [
      "In the Studio's last step, pick a platform (Instagram, Facebook, WhatsApp or LinkedIn) and a tone.",
      "Press Generate. Regenerate for fresh options.",
      "Edit the text freely, then copy it.",
      "For several photos at once, use the AI Content Generator.",
    ],
    link: { label: "AI Content Generator", href: "/AiGenerator" },
  },
  {
    id: "schedule",
    title: "Schedule a social post",
    keywords: ["schedule", "scheduled", "later", "future", "publish later", "calendar", "queue"],
    contexts: ["/studio"],
    intro: "Prepare a creative now and queue it for a future date.",
    steps: [
      "Finish your creative and caption in the Studio.",
      "Press Schedule, then choose the platform, date and time.",
      "Confirm. It appears under Scheduled in the Studio, where you can remove it.",
    ],
    tip: "Direct publishing to social accounts is coming. For now you will get your creative and caption ready to post.",
  },
  {
    id: "proposal",
    title: "Turn a Frame into a client proposal",
    keywords: ["proposal", "pdf", "presentation", "deck", "slides", "client proposal", "pitch"],
    contexts: ["/frame-detail", "/proposal"],
    intro: "Proposals turn a Frame into a branded, slide-style PDF for clients.",
    steps: [
      "Open a Frame and press Proposal (next to Share with client).",
      "Pick a theme and review the slides. Reorder or remove any slide.",
      "Edit the title and your welcome note.",
      "Press Download PDF.",
    ],
    link: { label: "Browse my Frames", href: "/Profile?tab=frames&visibility=public" },
  },
  {
    id: "client-board",
    title: "Share a Frame with a client (no account needed)",
    keywords: ["share", "client board", "link", "client", "private link", "revoke", "views", "send to client"],
    contexts: ["/frame-detail", "/shared"],
    intro: "A Client Board is a private link that shows your Frame under your agency branding.",
    steps: [
      "Open a Frame and press Share.",
      "Add an optional welcome message and an expiry date.",
      "Create the link and copy it. Clients can open it without signing up.",
      "Track views and revoke the link anytime from the menu (top-left) → Client Boards.",
    ],
    link: { label: "Manage client boards", href: "/shared" },
  },
  {
    id: "comments",
    title: "Comment and reply on a photo",
    keywords: ["comment", "comments", "reply", "feedback", "review", "discussion"],
    contexts: ["/home", "/postdetails"],
    intro: "Comments let advisors give feedback and swap tips under each photo.",
    steps: [
      "Open a photo and use the comment box.",
      "Press Reply under a comment to answer it.",
      "Tap the heart to like a comment.",
      "Use the ··· menu to edit or delete your own comment, or report someone else's.",
    ],
  },
  {
    id: "leaderboard",
    title: "Climb the Leaderboard and earn badges",
    keywords: ["leaderboard", "rank", "badge", "badges", "top", "points", "achievement"],
    contexts: ["/leaderboard", "/profile"],
    intro: "The Leaderboard ranks the most upvoted and most downloaded advisors.",
    steps: [
      "Post high-quality, original photos regularly.",
      "Photos earn upvotes and downloads over time.",
      "Check Leaderboard to see where you stand and which badges you have earned.",
    ],
    link: { label: "Open Leaderboard", href: "/Leaderboard" },
  },
  {
    id: "search",
    title: "Search by place or category",
    keywords: ["search", "find", "location", "destination", "category", "filter", "near"],
    contexts: ["/search", "/home"],
    intro: "Search finds photos and Frames by place and category.",
    steps: [
      "Open Search.",
      "Type a destination and choose a suggestion.",
      "Optionally add categories to narrow the results.",
    ],
    link: { label: "Open Search", href: "/search" },
  },
  {
    id: "fullscreen",
    title: "Open a photo and see its details",
    keywords: ["full screen", "fullscreen", "expand", "big", "view photo", "details", "open photo", "double tap", "zoom"],
    contexts: ["/home", "/postdetails"],
    intro: "Click any photo in the feed to open its details page with the big image, comments and actions.",
    steps: [
      "Click a photo in the feed.",
      "Double-click (or double-tap) the photo to upvote it. You'll see a quick animation.",
      "Scroll down to read and write comments, or to explore related photos.",
    ],
  },
  {
    id: "report",
    title: "Report or block someone",
    keywords: ["report", "block", "abuse", "inappropriate", "harass", "unblock", "blocked users"],
    contexts: ["/home", "/postdetails", "/settings"],
    intro: "You can report content and block users who bother you.",
    steps: [
      "Open the ··· menu on a post or comment and choose Report.",
      "Pick a reason and submit. Our team reviews it.",
      "To block someone, open their profile menu. Manage blocked users in Settings.",
    ],
  },
  {
    id: "notifications",
    title: "Notifications",
    keywords: ["notification", "notifications", "bell", "push", "alerts"],
    contexts: ["/home", "/settings"],
    intro: "Notifications tell you about activity on your posts and account updates.",
    steps: [
      "Press the bell in the top bar.",
      "Tap a notification to mark it read.",
      "Allow browser notifications when asked to get push alerts.",
    ],
  },
  {
    id: "password",
    title: "Change or reset my password",
    keywords: ["password", "reset password", "forgot", "change password", "login problem", "sign in"],
    contexts: ["/settings", "/login", "/forget-password"],
    intro: "You can change your password in Settings, or reset it from the login screen.",
    steps: [
      "Signed in: go to Settings → Change Password.",
      "Signed out: choose Forgot password on the login screen.",
      "Enter the code we email you, then set a new password.",
    ],
    link: { label: "Open Settings", href: "/settings" },
  },
  {
    id: "delete-account",
    title: "Delete my account",
    keywords: ["delete account", "close account", "remove account", "deactivate"],
    contexts: ["/settings"],
    intro: "You can permanently delete your account from Settings.",
    steps: [
      "Open Settings → Delete Account.",
      "Read what will be removed and confirm.",
    ],
    tip: "This cannot be undone.",
  },
  {
    id: "guest",
    title: "What can a guest do?",
    keywords: ["guest", "browse", "without account", "no account", "sign up"],
    contexts: ["/home"],
    intro: "Guests can browse the feed but can't upload, download or comment.",
    steps: [
      "Browse photos and Frames freely.",
      "To take part, choose Login from the menu (top-left) and create an account.",
    ],
  },
  {
    id: "categories",
    title: "Change my category preferences",
    keywords: ["category", "categories", "preferences", "interests", "feed topics"],
    contexts: ["/settings", "/category-preference"],
    intro: "Your category preferences shape what you see in the feed.",
    steps: ["Open Settings → Category Preferences.", "Select your interests and save."],
  },
];

export type ContextInfo = { label: string; suggestions: string[] };

export function contextFor(pathname: string): ContextInfo {
  const p = pathname.toLowerCase();
  if (p.startsWith("/studio"))
    return { label: "Marketing Studio", suggestions: ["How do I create a post for Instagram?", "How do I add my logo?", "Can I schedule a post?"] };
  if (p.startsWith("/brand"))
    return { label: "Brand Kit", suggestions: ["How do I set up my Brand Kit?", "Where does my logo appear?"] };
  if (p.startsWith("/shared"))
    return { label: "Client Boards", suggestions: ["How do I share a Frame with a client?", "How do I revoke a link?"] };
  if (p.startsWith("/proposal"))
    return { label: "Client Proposal", suggestions: ["How do I download the proposal PDF?", "Can I reorder slides?"] };
  if (p.startsWith("/frame-detail"))
    return { label: "Frame", suggestions: ["How do I share this Frame with a client?", "How do I make a proposal?", "How do I add posts to a Frame?"] };
  if (p.startsWith("/createdpost"))
    return { label: "Create Post", suggestions: ["Why was my photo rejected?", "How do I remove people from a photo?", "What are the upload limits?"] };
  if (p.startsWith("/createframes"))
    return { label: "Create Frame", suggestions: ["How do I create a Frame?", "Public vs private Frame?"] };
  if (p.startsWith("/postdetails"))
    return { label: "Photo", suggestions: ["How do I download this photo?", "How do I comment?", "How do I create a marketing kit?"] };
  if (p.startsWith("/profile"))
    return { label: "Profile", suggestions: ["How do I get verified?", "How do I use Personal Storage?", "How do badges work?"] };
  if (p.startsWith("/leaderboard"))
    return { label: "Leaderboard", suggestions: ["How do I climb the Leaderboard?", "How do badges work?"] };
  if (p.startsWith("/settings"))
    return { label: "Settings", suggestions: ["How do I change my plan?", "How do I get verified?", "How do I change my password?"] };
  if (p.startsWith("/search"))
    return { label: "Search", suggestions: ["How do I search by location?"] };
  if (p.startsWith("/aigenerator"))
    return { label: "AI Content Generator", suggestions: ["How do I generate captions?"] };
  return {
    label: "Home",
    suggestions: ["How do I upload a photo?", "How do I get verified?", "How do I create a marketing creative?", "How do I share a Frame with a client?"],
  };
}

const STOP = new Set(["how", "do", "i", "a", "the", "to", "my", "can", "what", "is", "of", "in", "on", "it", "me", "an", "and", "for", "with", "this", "that", "where", "does", "are", "you", "your", "make", "get", "use"]);

const tokens = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !STOP.has(t));

export function searchHelp(query: string, pathname: string): { best: HelpArticle | null; related: HelpArticle[] } {
  const q = query.toLowerCase();
  const qt = tokens(query);
  if (!qt.length) return { best: null, related: [] };

  const scored = HELP_ARTICLES.map((a) => {
    let score = 0;
    for (const kw of a.keywords) {
      if (q.includes(kw)) score += kw.includes(" ") ? 5 : 3;
    }
    const hay = tokens(`${a.title} ${a.keywords.join(" ")}`);
    for (const t of qt) {
      if (hay.includes(t)) score += 1.5;
      else if (hay.some((h) => h.startsWith(t) || (t.length > 3 && h.includes(t)))) score += 0.7;
    }
    if (score > 0 && a.contexts.some((c) => pathname.toLowerCase().startsWith(c))) score += 1.5;
    return { a, score };
  })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score);

  if (!scored.length || scored[0].score < 2) return { best: null, related: scored.slice(0, 3).map((s) => s.a) };
  return { best: scored[0].a, related: scored.slice(1, 4).map((s) => s.a) };
}
