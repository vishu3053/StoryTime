# StoryTime

A kids storytelling app built with Expo (React Native), plain JavaScript and Supabase.

<p>
  <img src="docs/screens/04-home.png" width="200" alt="Design of the home screen with six story categories">
  <img src="docs/screens/05-category-list.png" width="200" alt="Design of the list of animal stories">
  <img src="docs/screens/06-story-details.png" width="200" alt="Design of a story page">
</p>

These pictures are the designs the app is built from.

## What works so far

- [x] Parent accounts with emailed codes, consent, child profiles and a parental gate
- [x] 18 original stories to browse, filter and search
- [x] Reader that reads aloud, audio player, saved progress and favorites
- [ ] Library and offline downloads
- [ ] AI stories that a parent approves first
- [ ] Parent dashboard, time limits and bedtime lock

## Run it

1. `npm install`
2. `cp .env.example .env.local`, then fill in your Supabase URL and publishable key
   (Supabase dashboard > Project Settings > API Keys).
3. `npm start`, then press `i` for the iPhone simulator, or scan the QR code with the Expo Go app.

4. Set up the database and emails (below), or sign-up will not work.

After changing `.env.local`, stop the server and start it again.

## Set up the database

In the Supabase dashboard, open **SQL Editor**, paste each file from `supabase/migrations`
(oldest first) and run it. Run each file only once.

Then run `supabase/seed.sql` the same way to add the 18 starter stories. To change a story, edit
that file and run it again: it updates stories by title and keeps their ids.

## Set up emails with Resend

Sign-up and password reset email a code that is typed into the app. In the Supabase dashboard:

1. **Authentication > Email > SMTP Settings**: turn on custom SMTP with host `smtp.resend.com`,
   port `465`, username `resend` and your Resend API key as the password. The sender must be an
   address on a domain you verified in Resend.
2. **Authentication > Email templates**: paste `supabase/templates/confirmation.html` into
   *Confirm signup* and `supabase/templates/recovery.html` into *Reset password*.
3. Keep **Confirm email** switched on, and set the shortest password to 8 characters.

The Resend key belongs only in Supabase. Never put it in this project.

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/app` | Screens. Each file is one screen; `_layout.js` wraps them all |
| `src/components` | Reusable pieces: Button, Card, Text, Avatar, ScreenContainer, Art, Icon |
| `src/theme` | Colors, sizes, fonts |
| `src/hooks` | Shared logic for screens, such as loading children or submitting a form |
| `src/store` | What the app remembers: who is signed in, which child was chosen |
| `src/services` | Code that talks to Supabase |
| `src/utils` | Small helpers |
| `src/__tests__` | Tests |
| `supabase` | Database migrations, starter stories (`seed.sql`) and Supabase settings |
| `docs` | The full spec and screen designs |

`@/` in an import means the `src` folder.

## Check your work

- `npm test` runs all tests: the app, and the database rules with two parent accounts
- `npm run lint` finds mistakes
- `npm run format` tidies the code

## Secret keys

Only the Supabase URL and publishable key go in `.env.local`. AI keys and Supabase secret keys
never go in the app; from Phase 5 they live in Supabase secrets.
