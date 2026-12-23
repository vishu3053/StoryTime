> **Read `CLAUDE.md` first.** Its "Corrections" section overrides this document where they differ (notably: do not use Gemini).

# Kids Storytelling App: Master Build Prompt (React Native, Expo, Supabase)

Prepared December 21, 2026. Paste the **Master Prompt** (section 1) into your AI coding tool first, then feed it the **Phase Prompts** (section 9) one at a time.

---

## 0. Read this first (important decisions)

1. **Free AI tiers change often.** As of late 2026, permanent free tiers with no credit card exist on Groq, OpenRouter (`:free` models), Google AI Studio (Gemini Flash/Flash-Lite), NVIDIA NIM, Cerebras and Mistral. Limits are small and shift without notice (for example OpenRouter `:free` models were reported at about 20 requests/min and 50/day until you buy credits; Groq at about 30/min and about 1,000/day on its larger models). Verify current numbers on each provider’s rate-limit page before you commit.
2. **Free tiers may use your prompts for training** (Google states this for its free tier). This is a children’s app, so **never send a child’s name, age, photo, or any personal data to any AI provider.** Send only anonymous story parameters (theme, moral, length, reading level).
3. **Do not generate stories live in front of the child.** Generate on the parent side or in a background job, run a safety check, store the result in Supabase, then show only approved stories. This protects you from rate limits and from unsafe output.
4. **Child privacy law applies** (COPPA in the US, GDPR-K in the EU/UK, and India’s DPDP Act, which requires verifiable parental consent for children under 18). Build a parent account, a parental gate, and consent from day one.
5. **Architecture rule:** the mobile app never holds AI keys. All AI calls go through Supabase Edge Functions.

---

## 1. Master Prompt (copy this)

```
You are a senior React Native engineer and architect. Build "StoryTime", a kids storytelling app where children (ages 3-10) discover, read, and listen to stories. Stack: React Native + Expo (SDK latest stable, managed workflow, Expo Router, TypeScript strict), Supabase (Postgres, Auth, Storage, Edge Functions, Realtime, RLS). AI is provided by free-tier LLM APIs called ONLY from Supabase Edge Functions, with provider fallback.

PRODUCT RULES
- Two roles in one account: PARENT (owns the account, email/password, Google, Apple) and CHILD PROFILES (no email, just name-nickname, avatar, age band). A child never sees auth screens.
- Parental gate (simple math or press-and-hold) before: settings, profile management, downloads management, purchases, external links, AI story creation.
- No ads, no third-party trackers, no chat with strangers. Analytics are anonymous and opt-in.
- Offline-first for downloaded stories (text + audio).
- Accessibility: large touch targets (min 48dp), dyslexia-friendly font option, reduce-motion support, screen reader labels.

ENGINEERING RULES
- Expo Router file-based navigation, TypeScript strict, ESLint + Prettier.
- State: Zustand for UI state, TanStack Query for server state, MMKV for local cache, expo-sqlite or TanStack persist for offline.
- Styling: a design-token theme (colors, spacing, radius, typography), reusable components, light mode only at launch.
- Animations: react-native-reanimated + lottie-react-native; keep 60fps.
- Audio: expo-audio (or expo-av if needed) with background playback, lock-screen controls, 15s skip, speed control, sleep timer.
- Read-aloud fallback: expo-speech (on-device TTS, free).
- Secrets only in Supabase Edge Function secrets. Never in the app bundle.
- Every table has RLS enabled. Write policies and tests for them.
- Write unit tests (Jest) for logic and a few Maestro/Detox E2E flows for critical paths.
- Work phase by phase. At the end of each phase: list what was built, how to run it, and what is left. Ask me before starting the next phase.

DELIVERABLES: working code, SQL migrations, Edge Function code, seed data, README with setup steps, and an .env.example.
```

---

## 2. Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| App | React Native + Expo (managed), Expo Router, TypeScript | Fast iteration, OTA updates, one codebase |
| UI | Custom design system, Reanimated, Lottie, expo-linear-gradient, expo-image | Playful kid-friendly motion |
| State | Zustand + TanStack Query + MMKV | Simple, fast, offline cache |
| Backend | Supabase (Postgres, Auth, Storage, Edge Functions, Realtime) | One free-tier backend for everything |
| Auth | Supabase Auth: email/password, Google, Apple (required on iOS if you offer Google) | Standard |
| AI | Edge Function “AI router” over Groq, OpenRouter `:free`, Gemini Flash (free), NVIDIA NIM | Free, with failover |
| Audio | expo-audio, expo-speech, pre-generated audio files in Storage | Offline and background playback |
| Notifications | expo-notifications (parent-targeted bedtime reminders) | Retention without contacting kids |
| Monitoring | Sentry (free tier), Supabase logs | Crash and error tracking |
| Build/release | EAS Build, EAS Submit, EAS Update | Store builds without local native setup |

---

## 3. System architecture

```
[Expo App]
  |-- Auth (Supabase JS) ------------------> [Supabase Auth]
  |-- Reads (RLS-protected) ---------------> [Postgres]
  |-- Media (signed URLs) -----------------> [Storage: covers, audio, illustrations]
  |-- Realtime (story status) -------------> [Realtime]
  |-- invoke('generate-story') ------------> [Edge Function: AI Router]
                                                |-- 1. validate parent JWT + quota
                                                |-- 2. build safe prompt (no PII)
                                                |-- 3. try provider A -> B -> C (fallback)
                                                |-- 4. moderation pass (second LLM call + blocklist)
                                                |-- 5. save story as 'pending' or 'approved'
                                                '-- 6. optional: queue audio generation
```

### Edge Functions

- `generate-story`: parent-triggered, rate limited per account (for example 5 per day).
- `moderate-story`: runs a safety classifier prompt plus keyword blocklist, returns approved or rejected with reason.
- `generate-audio`: converts approved text to audio (see section 6), stores in Storage.
- `story-companion`: optional “Ask the story friend” Q&A, strictly scoped to the current story, pre-filtered input.
- `delete-account`: removes parent and all child data (privacy compliance).
- `cron-daily`: scheduled job for “Story of the Day” and cleanup.

### Folder structure

```
/app
  /(onboarding)  splash.tsx, welcome.tsx, slides.tsx
  /(auth)        sign-in.tsx, sign-up.tsx, forgot-password.tsx, verify-email.tsx, parental-consent.tsx
  /(profiles)    who-is-listening.tsx, create-child.tsx, edit-child.tsx
  /(tabs)        home.tsx, library.tsx, favorites.tsx, settings.tsx
  /story/[id]    index.tsx (details), read.tsx, listen.tsx
  /category/[slug].tsx
  /search.tsx
  /parent        gate.tsx, dashboard.tsx, create-story.tsx, review-stories.tsx, controls.tsx, subscription.tsx
/src
  /components /hooks /services (supabase, ai, audio) /store /theme /utils /i18n
/supabase
  /migrations /functions /seed.sql /config.toml
```

---

## 4. Database schema (Postgres)

```sql
-- parents are auth.users; extend with profiles
create table parent_profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text, country text, consent_given_at timestamptz,
  ai_enabled boolean default true, daily_story_quota int default 5,
  created_at timestamptz default now()
);

create table child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references parent_profiles on delete cascade,
  nickname text not null, avatar text, age_band text check (age_band in ('3-4','5-6','7-8','9-10')),
  daily_limit_minutes int, bedtime time, created_at timestamptz default now()
);

create table categories (
  id serial primary key, slug text unique, name text, icon_url text, sort int
);

create table stories (
  id uuid primary key default gen_random_uuid(),
  title text not null, summary text, moral text,
  category_id int references categories, age_band text, reading_minutes int,
  cover_url text, language text default 'en',
  source text check (source in ('curated','ai')) default 'curated',
  status text check (status in ('draft','pending','approved','rejected')) default 'draft',
  created_by uuid references parent_profiles, -- null for curated
  is_public boolean default false,           -- AI stories stay private to the parent's family
  created_at timestamptz default now()
);

create table story_pages (
  id uuid primary key default gen_random_uuid(),
  story_id uuid references stories on delete cascade,
  page_no int, text text, image_url text, audio_url text, audio_ms int,
  unique (story_id, page_no)
);

create table favorites (child_id uuid references child_profiles on delete cascade, story_id uuid references stories on delete cascade, primary key (child_id, story_id));

create table progress (
  child_id uuid references child_profiles on delete cascade,
  story_id uuid references stories on delete cascade,
  page_no int default 1, position_ms int default 0, completed boolean default false,
  updated_at timestamptz default now(), primary key (child_id, story_id)
);

create table downloads (child_id uuid, story_id uuid, downloaded_at timestamptz default now(), primary key (child_id, story_id));

create table ai_jobs (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references parent_profiles, params jsonb, provider text,
  status text default 'queued', story_id uuid references stories, error text, created_at timestamptz default now()
);

create table reading_sessions (child_id uuid, story_id uuid, started_at timestamptz, seconds int, mode text); -- for parent dashboard
```

### RLS rules (enable on every table)

- Curated stories (`source='curated'`, `status='approved'`) are readable by any signed-in parent.
- AI stories are readable only by `created_by = auth.uid()` and only when `status='approved'`.
- `child_profiles`, `favorites`, `progress`, `downloads`, `reading_sessions`: allowed only when the child belongs to `auth.uid()` (join through `child_profiles.parent_id`).
- `ai_jobs`: insert and select only by owner; updates only by the service role (Edge Function).
- Storage buckets: `covers` and `curated-audio` public-read; `family-audio` private with signed URLs.

---

## 5. AI agent design (free-tier, with failover)

**Provider chain** (all OpenAI-compatible, so one client works for all): Groq, then OpenRouter `:free` model, then Gemini Flash (free), then NVIDIA NIM. Keep the order and model names in a Supabase table or env var so you can swap them without an app update. On HTTP 429 or 5xx, move to the next provider immediately (no long retries).

**Story generation prompt skeleton (system):**

```
You write original bedtime stories for children aged {age_band}.
Rules: gentle tone, positive moral ({moral}), no violence, fear, death, romance, brands, real people, or politics. Simple vocabulary for the age band. Output strict JSON: {title, summary, moral, pages:[{page_no, text, illustration_prompt}]}. 6-10 pages, 2-4 short sentences per page.
```

User input is limited to **dropdowns and a short sanitized text field**: theme (animals, space, dinosaurs, fairy tales, adventure), hero type (a fox, an astronaut), moral (courage, kindness, honesty, sharing), length. Strip URLs, emails and names with a regex before sending.

**Safety pipeline (all required):**

1. Input filter (blocklist plus length cap).
2. Generation with JSON schema validation (reject and retry once on invalid JSON).
3. Second-pass moderation prompt returning `{safe: boolean, reasons: []}` and a local keyword blocklist.
4. Status `pending` until the **parent reviews** it in the Review Stories screen (recommended default). Auto-approve can be a parent setting.
5. Log every job in `ai_jobs` for debugging and abuse review.

**Free illustrations and audio options:**

- Illustrations: start with curated illustration packs and a library of reusable scene images keyed by theme. Free image-generation APIs are unreliable and often have licensing and safety gaps, so treat AI images as a later phase.
- Audio: use **expo-speech** (free, on-device) for AI stories. For curated stories, record or pre-generate audio once (a free-tier TTS or your own voice) and store the files in Supabase Storage so playback costs nothing at runtime.

**Story companion (optional, Phase 6):** a Q&A feature restricted to the current story’s text (“Why was the fox brave?”), parent-gated and with strict system prompt grounding. Skip it if you want a tighter scope.

---

## 6. Complete screen inventory

### A. Launch and onboarding

1. **Splash**: animated logo (Lottie), checks session and onboarding flag.
2. **Welcome**: mascot, tagline, “Get started” and “I already have an account”.
3. **Onboarding carousel (3 to 4 slides)**: discover stories, listen anywhere, learn values, safe for kids (parent controls).
4. **Permissions primer**: notifications (parent-targeted), explained in plain language.

### B. Authentication (parent)

5. **Sign up**: email, password, confirm, terms and privacy checkbox, Google and Apple buttons.
6. **Parental consent / age confirmation**: “I am the parent or guardian” plus country and consent.
7. **Verify email**: resend link, deep-link handling.
8. **Sign in**: email/password, social, biometrics for re-entry (optional).
9. **Forgot password** and **Reset password**.

### C. Profiles

10. **Who is listening?**: avatar grid of child profiles plus Add.
11. **Create / edit child**: nickname, avatar picker, age band, favorite topics.
12. **Parental gate** (reusable modal).

### D. Main app (child-facing tabs)

13. **Home (“Story Time”)**: greeting, search icon, “Choose a story category” grid (Adventure, Animals, Fairy Tales, Dinosaurs, Space, Bedtime), continue listening, story of the day, new arrivals.
14. **Category list**: grid or list of stories with filters (age, length, read or listen).
15. **Search**: recent searches, results, voice search optional.
16. **Story details**: cover, title, summary, moral, duration, Read, Listen, Download, Favorite.
17. **Reader**: illustrated pages, swipe, tap to read-aloud with word highlight, font size, page dots.
18. **Audio player (“The Brave Little Fox”)**: artwork, scrubber with time, play or pause, back 15 and forward 15, speed, sleep timer, favorite heart, mini-player across the app.
19. **Library (“My Stories”)**: tabs All, Downloaded, Favorites, with progress bars and play buttons.
20. **Favorites**: grid of hearted stories.
21. **Story complete**: celebration animation, star or badge, “Read another”.
22. **Rewards/badges** (optional): reading streaks, sticker collection.

### E. Parent area (behind gate)

23. **Parent dashboard**: time listened per child, completed stories, favorite categories.
24. **Create a story with AI**: dropdowns for theme, hero, moral, age, length, then progress state.
25. **Review stories**: pending AI stories with Approve, Edit, Reject.
26. **Parental controls**: daily time limits, bedtime lock, content age ceiling, allowed categories.
27. **Downloads manager**: storage used, delete downloads.
28. **Settings**: language, font (dyslexia-friendly), sound, notification schedule, voice speed.
29. **Subscription / upgrade** (optional, skip for MVP).
30. **Account**: change email or password, export data, **delete account**.
31. **About, Privacy Policy, Terms, Support/Contact.**

### F. System states

32. **Empty states, offline banner, error screens, loading skeletons, update-required screen, bedtime-lock screen, time-limit-reached screen.**

---

## 7. Milestones and timeline (about 15 to 25 days, matching the “Intermediate” label)

| Phase | Days | Goal | Exit criteria |
| --- | --- | --- | --- |
| 0. Setup and design | 1 to 2 | Repo, Expo, Supabase project, design tokens, Figma or reference screens | App boots, env wired, theme ready |
| 1. Auth and profiles | 3 to 5 | Splash, onboarding, sign up/in, consent, child profiles, parental gate | Full auth flow works, RLS tested |
| 2. Content and browsing | 4 to 6 | Schema, seed 15 to 20 curated stories, home, categories, search, details | Browsing works from live Supabase |
| 3. Reader and audio player | 4 to 5 | Reader, audio player, mini-player, progress save, favorites | Resume where you left off |
| 4. Library and offline | 2 to 3 | My Stories tabs, downloads, offline playback | Works in airplane mode |
| 5. AI story creation | 3 to 4 | Edge Functions, provider fallback, moderation, review screen | Safe story created and approved end to end |
| 6. Parent tools | 2 to 3 | Dashboard, time limits, bedtime lock, account deletion | Controls enforced in app |
| 7. Polish and QA | 2 to 3 | Animations, accessibility, performance, bug fixing, tests | No critical bugs, 60fps scroll |
| 8. Release | 1 to 2 | EAS builds, store listing, privacy forms, TestFlight and internal testing | Submitted to both stores |

For a solo developer, treat 25 days as realistic and trim the optional items (rewards, story companion, subscription) to hit 15.

---

## 8. Quality, security and compliance checklist

- RLS on every table, tested with two different parent accounts.
- No AI keys in the client. Rate limit per parent in the Edge Function.
- Apple Kids Category and Google Play Families Policy: no behavioral ads, no analytics SDKs that collect identifiers, parental gate before external links.
- Privacy policy and data deletion route inside the app (store requirement).
- Content license: only use stories you wrote, public-domain texts, or AI-generated originals. Do not copy copyrighted stories or characters.
- Accessibility pass (VoiceOver and TalkBack), and test on a low-end Android device.
- Crash reporting with Sentry, with child nickname and any free text scrubbed.

---

## 9. Phase prompts (feed one at a time after the Master Prompt)

**Phase 0**

```
Initialize an Expo (TypeScript, Expo Router) project named storytime. Set up ESLint, Prettier, absolute imports, a theme file with color/spacing/typography tokens (soft purple primary, warm orange accent, rounded cards), a Supabase client, env handling, and a base Button, Card, Text, Avatar, and ScreenContainer component. Create the Supabase project config (supabase/config.toml) and an empty migration folder.
```

**Phase 1**

```
Build the splash, welcome, 4-slide onboarding, sign-up, sign-in, forgot/reset password, email verification, and parental consent screens using Supabase Auth (email/password, Google, Apple). Add the parent_profiles and child_profiles migrations with RLS. Build Who-is-listening, Create-child, and a reusable ParentalGate modal. Persist onboarding-complete and the selected child in MMKV. Add route guards so unauthenticated users only see auth screens.
```

**Phase 2**

```
Create migrations for categories, stories, story_pages with RLS and a seed.sql of 18 curated stories (6 categories, 3 each, 6 to 8 pages each, original text). Build Home (category grid, continue listening, story of the day), Category list with filters, Search with debounce, and Story Details. Use TanStack Query with caching and skeleton loaders.
```

**Phase 3**

```
Build the Reader (swipe pages, font size control, read-aloud with expo-speech and word highlight) and the Audio Player screen matching this layout: full-bleed illustration, title, one-line summary, scrubber with elapsed and remaining time, play/pause, back 15, forward 15, speed, sleep timer, heart. Add a global mini-player, background playback with lock-screen controls, and save progress to the progress table every 5 seconds and on exit. Add favorites.
```

**Phase 4**

```
Build the Library (My Stories) with All, Downloaded, Favorites tabs, progress indicators and play buttons. Implement downloads: save story JSON, images and audio to the file system, track in the downloads table and a local index, support offline playback and a storage manager in settings.
```

**Phase 5**

```
Implement Supabase Edge Functions generate-story and moderate-story in TypeScript (Deno). Create an AI router that tries providers in order (Groq, OpenRouter :free model, Gemini Flash, NVIDIA NIM) through OpenAI-compatible endpoints, with fail-fast fallback on 429/5xx, provider config in a table, and secrets in Supabase secrets. Enforce per-parent daily quota, input sanitization with no personal data, strict JSON schema output, a second-pass safety check plus blocklist, and ai_jobs logging. Build the Create-Story-with-AI screen (dropdowns only plus an optional short sanitized note), a progress state using Realtime, and the Review Stories screen (approve, edit, reject).
```

**Phase 6**

```
Build the parent dashboard (reading_sessions charts), parental controls (daily limit, bedtime lock, age ceiling, allowed categories) enforced globally with lock screens, notification scheduling, account export and a delete-account Edge Function that cascades all data, and the settings, privacy, terms and support screens.
```

**Phase 7**

```
Polish: Lottie story-complete celebration, reduced-motion support, dyslexia-friendly font option, screen-reader labels, empty/error/offline states, performance profiling (FlashList, image caching with expo-image), Sentry integration with PII scrubbing, Jest unit tests and 3 Maestro flows (sign-up to first story, offline playback, AI story creation to approval).
```

**Phase 8**

```
Configure EAS (build profiles, app.json, icons, splash, bundle ids), environment secrets, EAS Update channels, and generate a release checklist covering Apple Kids Category and Google Play Families Policy requirements, data safety forms, screenshots and TestFlight and internal testing steps.
```

---

## 10. Practical tips

- **Start with curated content.** AI stories are a bonus feature, because free-tier limits are low and quality varies. A solid library of 15 to 20 curated stories makes the app useful on day one.
- **Cache everything AI-generated.** Once a story is approved, it is just a row in Postgres. Reuse it, never regenerate.
- **Keep the provider list in config**, not code, since free tiers appear, shrink, and vanish quickly.
- **Design for the day free tiers disappear:** the AI feature should be removable or swappable for a paid key by changing one secret and one config row.
- Free-tier Supabase projects pause after inactivity, so upgrade before launch if the app has real users.

I can also write the full SQL migrations, the Edge Function code for the AI router, or the Expo Router screen skeletons next. Tell me which you want first.
