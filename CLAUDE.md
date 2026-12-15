# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Business and domain context is in `../CLAUDE.md`. This folder is the **UI revamp + new front-end-only features** copy of the consumer web app (`../Frame-The-World/` is the untouched live app). Stack, auth, routes and the API layer are the same as the live app (Next.js 16, React 19, Zustand, TanStack Query; `npm run dev`, `npm run build` is the only type-check; React Compiler is on, so keep components pure).

`src/lib/axios.ts` has a hard-coded `baseURL`. Do not commit a changed host.

## Revamp features (this copy only)

Front-end only: no new backend endpoints. Mock data is in `src/mocks/`; user data is in persisted Zustand stores (`ftw-*` localStorage keys). The original UI (header drawer, `StickyCreateBar`) is unchanged; the drawer opens from the left at full height and lists Marketing Studio, Client Boards and Brand Kit.

- **Marketing Studio** (`/studio`) — `components/studio/templates.tsx` holds the layouts ("archetypes") and the template catalogue. Layouts render at true pixel size; previews are the same DOM scaled by `ScaledFrame`; export is `html-to-image` on a hidden full-size copy. Wide formats (Facebook, LinkedIn, email) fall back to the `wide` layout. `ARCH_FIELDS` says which text boxes a layout uses; `FIELD_SPECS` marks layouts (currently `event`) where every element is its own editable/removable field (`text.fields`, empty = removed). The `event` layout is a replica of a reference poster and draws a real QR code with `qrcode-generator`. Photos go through `app/api/image-proxy` (allow-listed hosts) so remote images export. Use system fonts in creatives: web fonts don't export reliably.
- **Brand Kit** (`/brand`, `brandStore`) feeds the Studio, proposals and client boards.
- **Proposal** (`/proposal/[id]`) — 1280×720 slides captured into a `jspdf` PDF.
- **Client boards** — `ShareFrameModal` → `shareStore`; `/shared` manages them; `/b/[token]` is public (middleware lets `/b/*` through). Storage is per-browser, so links only work in the browser that created them.
- **Comments** — `components/post/CommentsPanel.tsx` + `commentsStore` (replies, likes), shown on `/postdetails`.
- **Help Center** — `HelpLauncher` (floating button) + `HelpCenter`, answers from `mocks/helpKnowledge.ts`; `<HelpHint topic=… />` adds contextual "?" buttons.
- Gated actions (export, schedule, share, comment) go through `executeWithCheck` (`providers/AccessControlProvider`).
