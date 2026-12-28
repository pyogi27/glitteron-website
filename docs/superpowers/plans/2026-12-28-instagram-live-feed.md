# Instagram Live Feed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status:** parked on 2026-12-28, to be picked up later. Option A below was recommended but not yet confirmed. No code written.

**Goal:** The home page social section shows the 6 latest @litmeup.in Instagram posts instead of 6 stock photos.

**Architecture:** Same shape as the Google Reviews banner: a server-only fetch with a 1-hour cache, a pure mapper with its own self-check, and an async server component. No backend or database change.

**Tech Stack:** Next.js 16 (read `node_modules/next/dist/docs/` first), Instagram API with Unified Login (`graph.facebook.com`).

**Spec:** none separate; the decisions are recorded here.

## Approaches considered

- **A. Official Instagram API (recommended).** Free, keeps our design, no third party. Needs a one-time account and token setup.
- **B. Widget service such as Behold.** Quicker setup, but adds a second company and a limited free tier.

## Before starting (account owner)

- [ ] @litmeup.in is a Business or Creator account.
- [ ] That account is added to the Meta business portfolio.
- [ ] A Meta app (the existing "GlitterOn Bot" in the portfolio may do) has a Facebook Login for Business configuration with `instagram_basic`, token expiry "never". Standard Access is enough for our own account, so no App Review.
- [ ] `INSTAGRAM_ACCOUNT_ID` and `INSTAGRAM_ACCESS_TOKEN` are set in App Runner (and `.env.local`). Never paste the token in chat or commit it.

Docs: https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started

## Global Constraints

- Token is server-only: no `NEXT_PUBLIC_` prefix, never in a client component, URL or log.
- Cache 3600 s, request timeout 5000 ms, 6 posts.
- On any failure show the heading and a "Follow @litmeup.in" link with no tiles. No stock photos.
- No new dependencies.

## Review Focus

- Env vars missing (local, Docker build): section renders the fallback, build does not fail.
- Token revoked or expired: fallback, one log line with the HTTP status only.
- Video or reel post: uses `thumbnail_url`, never the video file as an image.
- A post with no usable image or permalink (copyright-muted media omits `media_url`): skipped.
- Fewer than 6 posts: the grid shows what there is.

---

### Task 1: Fetch and map posts

**Files:**
- Create: `lib/instagram.ts`, `lib/instagram.test.mjs`, `lib/api/instagram.ts`

**Interfaces:**
- Produces: `interface InstagramPost { id: string; image: string; permalink: string; alt: string }`
- Produces: `mapInstagramMedia(json: unknown): InstagramPost[]` in `lib/instagram.ts`
- Produces: `fetchInstagramPosts(): Promise<InstagramPost[]>` in `lib/api/instagram.ts`, `[]` on any failure

- [ ] **Step 1: Write the failing self-check** `lib/instagram.test.mjs`

```js
import assert from 'node:assert/strict'
const { mapInstagramMedia } = await import('./instagram.ts')

const got = mapInstagramMedia({ data: [
  { id: '1', media_type: 'IMAGE', media_url: 'https://a/1.jpg', permalink: 'https://ig/1', caption: 'Brass pendant\nmore' },
  { id: '2', media_type: 'VIDEO', media_url: 'https://a/2.mp4', thumbnail_url: 'https://a/2.jpg', permalink: 'https://ig/2' },
  { id: '3', media_type: 'VIDEO', media_url: 'https://a/3.mp4', permalink: 'https://ig/3' },
  { id: '4', media_type: 'IMAGE', media_url: 'https://a/4.jpg' },
] })
assert.deepEqual(got, [
  { id: '1', image: 'https://a/1.jpg', permalink: 'https://ig/1', alt: 'Brass pendant' },
  { id: '2', image: 'https://a/2.jpg', permalink: 'https://ig/2', alt: 'LitMeUp on Instagram' },
])
assert.deepEqual(mapInstagramMedia(null), [])
assert.deepEqual(mapInstagramMedia({ error: {} }), [])
```

- [ ] **Step 2:** `node --experimental-strip-types lib/instagram.test.mjs` fails with a missing module.
- [ ] **Step 3:** Implement `mapInstagramMedia`: first caption line as `alt`; validate every field, the input is external.
- [ ] **Step 4:** The same command exits 0.
- [ ] **Step 5:** Implement `fetchInstagramPosts`, following `lib/api/googleReviews.ts`. Request `https://graph.facebook.com/v27.0/{INSTAGRAM_ACCOUNT_ID}/media?fields=id,media_type,media_url,thumbnail_url,permalink,caption&limit=6` with the token in the `Authorization: Bearer` header. Check the current API version and header support in the docs first.
- [ ] **Step 6:** Commit `feat: fetch latest Instagram posts`

### Task 2: Show them on the home page

**Files:**
- Modify: `components/home/SocialGrid.tsx` (drop `SOCIAL_IMAGES`, make it async)
- Modify: `next.config.ts` (`images.remotePatterns`: `**.cdninstagram.com`, `**.fbcdn.net`)

**Interfaces:**
- Consumes: `fetchInstagramPosts()` from Task 1; the Instagram entry in `SOCIAL_LINKS` (`lib/site.ts`) for the follow link

- [ ] **Step 1:** Render each post as a link to `permalink` (new tab, `rel="noopener noreferrer"`, `alt` from the post), keeping the current grid and hover overlay. Empty list: heading and follow link only.
- [ ] **Step 2:** `npx tsc --noEmit -p .` passes.
- [ ] **Step 3:** With env vars set, the home page shows real posts at 375 px and 1440 px and each opens the right post. With them unset, the fallback shows and `npm run build` succeeds.
- [ ] **Step 4:** Commit `feat: show live Instagram feed on home page`

### Task 3: Deploy

- [ ] Add both env vars to the App Runner service **before** deploying.
- [ ] Deploy, then check the home page after an hour: the page may be built without the vars and fills in on its first revalidation.
