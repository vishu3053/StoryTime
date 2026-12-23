# StoryTime

Kids storytelling app (ages 3 to 10): discover, read and listen to stories. React Native + Expo (Expo Router, plain JavaScript), Supabase backend, free-tier AI called only from Supabase Edge Functions. Phases 0 to 3 (setup, accounts, consent, child profiles, parental gate, stories and browsing, reader, audio player, saved progress, favorites) are built; see `README.md` for how to run it. Read `AGENTS.md` for Expo-specific rules.

## Where things are

- `docs/master-prompt.md`: full spec. Section 1 is the master prompt, 4 the schema, 5 the AI design, 6 the 32 screens, 7 the milestones, 9 the phase prompts.
- `docs/screens/*.png`: visual target for 16 key screens (390x844 pt, exported at 2x).
- `docs/prototype-source.html`: source of the animated mockup. Reuse its SVG art (fox, bear, cat, owl, lion, category icons, forest scene), spacing and colors. It is a film, not app code: do not port its structure.
- `docs/storytime-demo.mp4`: 73-second walkthrough showing flow and motion.
- `docs/slides/`: client deck, one HTML file per slide. A summary of the spec; the spec wins.

## How to work

1. Work one phase at a time, using the phase prompts in section 9 of the spec, starting with Phase 0.
2. End each phase by showing its exit criterion (section 7) working, then list what was built, how to run it and what is left. Wait for approval before the next phase.
3. Check current package versions and Expo SDK compatibility rather than relying on memory.
4. Screens without a PNG follow the same visual system.

## Corrections (these override the spec and the deck)

### Language: JavaScript, not TypeScript
- The owner is not familiar with TypeScript. All code is plain JavaScript: `.js` files only, including the Supabase Edge Functions. No `.ts`/`.tsx`, no type annotations, no `tsconfig.json`.
- Wherever the spec says TypeScript or shows a `.tsx` path, use the `.js` equivalent.
- Validate data at the boundaries (forms, AI output, API responses) at runtime, since no compiler checks it.

### Project layout
- Routes live in `src/app/`, not `/app`. Import with `@/`, for example `@/components`.
- The current Supabase CLI uses `supabase/config.jsonc`, not `config.toml`.

### Accounts and storage
- Email and password only for now. Google and Apple sign-in are postponed.
- Confirmation and password reset use typed codes (OTP), sent by Resend through Supabase custom SMTP. No email links.
- Local storage is `localStorage` from `expo-sqlite`, not MMKV, so the app keeps working in Expo Go.
- Route guards live in `src/app/_layout.js` and follow `useAppStage()`.

### Stories
- `categories.id` is the category name used in the app (`adventure`, `bed`...), not a number. Covers are drawings from `drawings.js`, named by `stories.cover_art`.
- All screens share one list, `useStories()`. Only `searchStories()` asks the database to filter.
- The bottom tab bar has Home and Favorites. Library (Phase 4) and Settings (Phase 6) add their own tab.

### Reading aloud
- `src/services/narrator.js` is the only thing that reads stories, for both the reader and the player. Screens show `useNarrator()` and call its functions. `voice.js` holds the two voices.
- The reader always uses the phone's voice (expo-speech), because that reports each word. The player uses `stories.audio_url` when a story has a recording, otherwise the phone's voice. Only a recording gets lock-screen buttons.
- One recording per story, not per page. `story_pages.audio_ms` is the length of each page inside it, and must be filled in for every page of a recorded story.
- A saved place is a page plus the milliseconds since that page started, so it fits both voices. Opening a story without moving on is not saved.
- Pausing stops the phone's voice and starts it again at the same word, because Android cannot pause it.
- With the sleep timer on, stories for the same age follow each other until it ends; the stories are too short for a timer otherwise.
- `expo-audio` must keep the microphone permission switched off in `app.json`.

### AI providers
- **Do not use Gemini.** The Gemini API terms (effective March 23, 2026) forbid use in an app "directed towards or is likely to be accessed by individuals under the age of 18". Chain: Groq, then OpenRouter `:free`.
- Groq's services agreement (6.3) makes the developer responsible for legal compliance in apps used by minors. OpenRouter also routes to other model hosts, so check the terms of each model chosen.
- NVIDIA NIM is unverified for a children's app and for production use. Leave it disabled until its terms are checked.
- The app must work fully with AI switched off.

### Schema and RLS
- The spec lets parents read AI stories only when `approved`, which would make the Review screen impossible. The owning parent may read their own AI stories in every status. The child UI queries `approved` only.
- Only the Edge Function (service role) creates AI stories. Do not let clients set `status`, `source` or `is_public` directly: approve, edit and reject go through a function that checks ownership.
- Edited AI text must pass moderation again before approval.
- `story_pages` needs its own policy that follows the parent story.
- `downloads` and `reading_sessions` need foreign keys with `on delete cascade`; `reading_sessions` also needs a primary key.
- `ai_jobs.parent_id` and `stories.created_by` need `on delete cascade`, or account deletion fails.
- `child_profiles` lacks columns the screens need: age ceiling, allowed categories, favorite topics, bedtime lock on/off.
- Clients must not be able to change `parent_profiles.daily_story_quota`.
- Enforce the daily quota atomically in the database, not by a read followed by a write.

### Schedule
- The phases add up to 22 to 33 days run one after another, not 15 to 25. Cut rewards, story companion and subscription first.

## Rules that never bend

- No AI keys in the app bundle.
- Never send a child's name, age, photo or other personal data to an AI provider. Age band as a reading level is fine.
- No AI story reaches a child without passing moderation and parent approval.
- RLS on every table, tested with two parent accounts.
- No ads and no trackers. Parental gate before settings, external links, purchases and AI creation.
- Scrub nicknames and free text from crash reports.
- Original or public-domain stories and art only.

A consent checkbox alone may not count as verifiable parental consent under COPPA or India's DPDP Act. Flag this for legal review before launch; do not present it as solved.

## Visual system

| Token | Value |
|---|---|
| Ink | `#241A47` |
| Body text | `#5A5080` |
| Paper | `#FAF7FF` |
| Lavender | `#EFE8FF` |
| Primary purple | `#6C4CF1` |
| Accent orange (dark text on it) | `#F59E3B` |
| Success green | `#1F7F5E` |
| Night | `#181240` |
| Reader page / word highlight | `#FFFBF2` / `#FFC766` |

Poppins Bold for headings, DM Sans for text. Cards 22 to 24 radius, buttons 58 high and fully rounded, touch targets at least 48dp.
