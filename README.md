# Deco My Mizwad · زيّن مذودي

A shared online manger (مذود) for the Orthodox Nativity. You create your manger and send the link. Friends and family leave messages that become decorations in it. Everything stays sealed until **7 January**, when a star rises and the messages open.

Inspired by the "Deco My Tree" idea. All code, art, text and branding here must be original.

**Status:** planning only. The repo has no code yet.
**Deadline:** the reveal is 7 January 2027. To give people time to leave messages, launch by **31 December 2026**.

---

## 1. Product

### Principles

- Leaving a message takes under a minute, with no account.
- Arabic first (right to left), with English as a second language.
- Mobile first. Most links will be opened from WhatsApp.
- Warm and reverent, never childish or preachy.
- Sealed means sealed: the server never sends message content early.

### Roles

| Role    | Can do                                                                |
| ------- | --------------------------------------------------------------------- |
| Owner   | Create a manger, share it, read and delete messages after the reveal  |
| Visitor | Open a shared link, leave a message, see the manger and message count |
| Admin   | Remove reported content (by script or database console in v1)         |

### Core flow

1. Owner enters a manger name and picks a scene theme.
2. The app creates a public link (`/m/{slug}`) and a private owner link.
3. Visitor picks a decoration, writes a name (or stays anonymous), writes a message with emojis, and sends.
4. The decoration appears in the scene.
5. At the reveal, the star rises and the owner taps decorations to read messages.

---

## 2. Features

### MVP

- Create a manger (no sign-up)
- Private owner link to get back in from another device
- Share button (Web Share API, WhatsApp, copy link)
- Leave a message: name or anonymous, text up to 500 characters, emojis, decoration
- Layered 3D-like manger scene that fills as messages arrive
- Countdown to the reveal
- Server-enforced sealing
- Star-rising animation and message reader
- Owner can delete messages; anyone with access to a message can report it
- Arabic and English
- Link preview image for WhatsApp

### Release 2: season features

- The approaching star, warming manger, meaningful decorations and greeting reveal (in the MVP if time allows, otherwise here)
- Daily fast journey: one short verse or good deed per day, reviewed by a priest or servant
- A gift of the heart attached to a message
- Magi journey tied to the countdown
- Save the scene as an image
- Ambient sound, off by default
- Owner option to make messages public after the reveal
- Optional Google sign-in to manage several mangers

### Release 3: together

- Group mangers for churches and Sunday school classes, joined by link or QR code
- Church wall: full-screen projector view that opens messages one at a time
- Voice messages, up to 60 seconds
- Kiahk theme, using only art and audio we have rights to

### Release 4

- Real 3D scene (React Three Fiber), lazy loaded, with the 2.5D scene as fallback
- Other feasts and birthdays, each manger with its own reveal date

### Not in scope

Payments, ads, direct messaging, public profiles, native apps, photo uploads.

---

## 3. User stories

**Owner**

- **O1.** As an owner, I want to create a manger in one step, so I can share it right away.
  _Done when:_ entering a name gives me a public link and an owner link.
- **O2.** As an owner, I want to get back to my manger on another device.
  _Done when:_ opening the owner link restores owner access.
- **O3.** As an owner, I want to see how many messages are waiting without reading them.
  _Done when:_ the count is visible and no API response contains content before the reveal.
- **O4.** As an owner, I want to read my messages on 7 January.
  _Done when:_ after the reveal time, tapping a decoration shows sender and text, and a list view shows all of them.
- **O5.** As an owner, I want to delete a hurtful message.
  _Done when:_ it disappears from the scene and list.

**Visitor**

- **V1.** As a visitor, I want to leave a message without signing up.
- **V2.** As a visitor, I want to choose my name or stay anonymous.
- **V3.** As a visitor, I want to choose a decoration and add emojis.
  _Done when:_ the decoration appears in the scene after sending.
- **V4.** As a visitor, I want to know my message is sealed until 7 January.
- **V5.** As a visitor, I want to create my own manger after sending.

**Everyone**

- **E1.** As a user, I want to switch between Arabic and English.
- **E2.** As a user with reduced motion enabled, I want the reveal without heavy animation.
- **E3.** As a keyboard or screen reader user, I want every decoration reachable as a button or list item.

**Later releases**

- **R1.** As a visitor, I want a daily verse or good deed, so I have a reason to come back.
- **R2.** As a visitor, I want to attach a promise, such as praying for the owner.
- **R3.** As a visitor, I want to record a voice message.
  _Done when:_ I can listen before sending, and only an allowed reader can play it after the reveal.
- **R4.** As a servant, I want one manger for my class.
  _Done when:_ children join by QR code without accounts.
- **R5.** As a servant, I want to show the wall on a projector.
  _Done when:_ I review messages privately first, and only approved ones appear.
- **R6.** As an owner, I want to make messages public, save the scene as an image, and keep several mangers under one sign-in.
  _Done when:_ senders are told before sending if their message may become public.
- **R7.** As an owner, I want to choose a feast or birthday with its own reveal date.

---

## 4. Brainstorm: ideas that make it ours

Ordered by value for effort.

| Idea                       | What happens                                                                                                             | When             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| **The star approaches**    | A faint star starts at the edge of the sky and moves closer each day, arriving over the manger at the reveal             | MVP or release 2 |
| **The manger warms up**    | Each message adds straw, and the light grows brighter at 5, 15 and 30 messages                                           | MVP or release 2 |
| **Meaningful decorations** | Lamb, dove, candle, bell, straw bundle, gold, frankincense, myrrh, shepherd's staff, kahk                                | MVP or release 2 |
| **Greeting reveal**        | With the star: «المجد لله في الأعالي، وعلى الأرض السلام، وبالناس المسرة» (Luke 2:14, Van Dyck)                           | MVP or release 2 |
| **Fast journey**           | A daily short verse or good deed during the last days of the Nativity fast. A priest or servant should check the content | Release 2        |
| **A gift of the heart**    | The sender can attach a promise, such as "I will pray for you"                                                           | Release 2        |
| **Magi journey**           | Three travellers walk across the screen as the countdown progresses                                                      | Release 2        |
| **Kiahk theme**            | A night sky and sound inspired by the Kiahk praises, using only audio we have rights to                                  | Release 3        |
| **Church wall**            | One projected manger for a whole Sunday school class, joined by QR code                                                  | Release 3        |

---

## 5. Look and feel

**Approach: layered 2.5D, not real 3D, for the MVP.** Stacked transparent layers (sky, stable, hay, manger, decorations, foreground) with slight parallax on pointer or device tilt. It loads fast on cheap phones, is quicker to build, and looks like a paper diorama.

- Portrait layout designed for a 390 px wide screen
- Palette: midnight blue `#0F1B3D`, gold `#E8B64C`, straw `#D9A75A`, wood `#6B4226`, parchment `#F6EBD4`
- Fonts: Amiri or Aref Ruqaa for headings, IBM Plex Sans Arabic for body text
- Decorations sit in predefined slots. Show up to 30 at once and page through the rest
- Art: original SVG or WebP. Placeholder shapes are fine at first. Record the source and licence of every asset in `CREDITS.md`
- Animation: CSS and Motion. Respect `prefers-reduced-motion`
- Depictions of holy figures should follow Coptic iconographic sensibility. For v1, show the manger, animals and star only

---

## 6. Tech stack

| Layer              | Choice                                              | Why                                                              |
| ------------------ | --------------------------------------------------- | ---------------------------------------------------------------- |
| Framework          | Next.js 16 (App Router), React, TypeScript          | One codebase for front and back, built for Vercel                |
| Styling            | Tailwind CSS                                        | Fast, with good right-to-left support through logical properties |
| Animation          | Motion                                              | Star and decoration animations                                   |
| Database           | Neon Postgres (free) through the Vercel Marketplace | Wakes by itself after idling                                     |
| ORM                | Drizzle                                             | Light, typed, simple migrations                                  |
| Validation         | Zod                                                 | Shared client and server rules                                   |
| Translation        | next-intl                                           | Arabic and English                                               |
| Voice storage      | Vercel Blob, private store                          | Audio stays sealed like text                                     |
| Sign-in (optional) | Better Auth with Google                             | Only for owners with several mangers                             |
| 3D (release 4)     | React Three Fiber                                   | Loaded only on capable devices                                   |
| Tests              | Vitest, Playwright                                  | Logic and end-to-end flow                                        |
| Hosting            | Vercel Hobby                                        | Free, preview deploy for each pull request                       |
| CI                 | GitHub Actions                                      | Lint, type check, test, build                                    |

**Free tier notes (checked December 2026, verify before launch)**

- Neon: about 1 GB storage and 100 compute-hours per project each month. Avoid frequent polling, which keeps the database awake.
- Supabase was not chosen because free projects pause after a week of inactivity.
- Vercel Hobby is for personal, non-commercial use only. Ads or paid work require a paid plan.

No cron job is needed. The reveal is a time comparison on the server.

---

## 7. Architecture

### Routes

| Route                | Purpose                                       |
| -------------------- | --------------------------------------------- |
| `/[locale]`          | Landing page                                  |
| `/[locale]/create`   | Create a manger                               |
| `/[locale]/m/[slug]` | Manger scene, visitor or owner view           |
| `/[locale]/owner`    | Exchanges the owner link for a session cookie |
| `/[locale]/privacy`  | Short privacy page                            |

### Server operations

| Operation       | Rules                                                             |
| --------------- | ----------------------------------------------------------------- |
| `createManger`  | Validate name, create slug and owner token, set cookie            |
| `getManger`     | Return name, theme, count, decoration types. **No names or text** |
| `addMessage`    | Validate, rate limit, insert                                      |
| `getMessages`   | Owner only **and** reveal time passed                             |
| `deleteMessage` | Owner only                                                        |
| `reportMessage` | Increment report count                                            |

### Data model

```
mangers
  id            uuid pk
  slug          text unique        -- random, at least 10 characters
  title         text               -- 1..40
  theme         text
  owner_hash    text               -- SHA-256 of owner token
  created_at    timestamptz

messages
  id            uuid pk
  manger_id     uuid fk -> mangers on delete cascade
  sender_name   text null          -- null = anonymous, max 40
  body          text               -- 1..500
  decoration    text               -- from an allowed list
  ip_hash       text               -- salted, for rate limiting only
  report_count  int default 0
  created_at    timestamptz
  index (manger_id, created_at)
```

### Additions for later releases

Put these columns in the **first** migration, so later releases need no reshaping:

```
mangers:  kind (personal | group), occasion, reveal_at timestamptz,
          visibility (owner | public), user_id null
messages: promise null, audio_key null, audio_seconds null,
          approved_at null   -- group wall only
daily_content: date, locale, text, reviewed_by
```

- Audio: at most 60 seconds and 2 MB, check the file type on the server, serve only through an authorized route, delete the file when the message is deleted.
- Group mangers may involve children: owner-only reading, approval before projecting, no surnames requested, and voice off by default.
- `reveal_at` is set by the server from the occasion. In release 1 it is always the value below.

### Reveal rule

```
REVEAL_AT = 2027-01-06T22:00:00Z   // 00:00 on 7 January, Cairo
```

- One global instant for everyone, decided by the server clock, never the device clock.
- Before it, message content is never queried for, rendered or sent to the browser.
- A `REVEAL_AT_OVERRIDE` variable lets us test. It is ignored in production.

### Security and privacy

- Owner token: 32 random bytes. Store only its hash. Cookie is `HttpOnly`, `Secure`, `SameSite=Lax`.
- Put the token in the URL fragment (`/owner#slug.token`) so it stays out of server logs, then send it by POST.
- Tell the owner plainly: losing the owner link and cookie means losing access.
- Rate limit: 20 messages per hour per IP hash per manger. Keep it generous because mobile users often share IP addresses.
- Render all user text as plain text. No HTML.
- Count characters with `Intl.Segmenter`, so one emoji counts as one. Also cap byte length.
- Do not collect emails or phone numbers. Do not store raw IP addresses.
- `noindex` on manger pages.

### Folder layout

```
src/
  app/[locale]/...
  components/scene/     # layers, decorations, star
  components/ui/
  db/                   # schema, client, migrations
  lib/                  # reveal, auth, rate-limit, validation
  messages/             # ar.json, en.json
public/art/
tests/
```

### Environment variables

| Name                   | Purpose                  |
| ---------------------- | ------------------------ |
| `DATABASE_URL`         | Neon connection string   |
| `IP_HASH_SALT`         | Salt for IP hashing      |
| `REVEAL_AT`            | Reveal instant           |
| `REVEAL_AT_OVERRIDE`   | Testing only             |
| `NEXT_PUBLIC_SITE_URL` | Share links and previews |

Commit `.env.example`. Never commit real secrets.

---

## 8. Deployment

1. Import the GitHub repo into Vercel.
2. Add Neon from the Vercel Marketplace.
3. Use a separate Neon branch for preview deploys.
4. Set the environment variables.
5. Run Drizzle migrations.
6. Merge to `main` to deploy to production.

---

## 9. Roadmap

| Dates      | Milestone                                             |
| ---------- | ----------------------------------------------------- |
| 26–27 Dec  | Project setup, database, create manger, leave message |
| 28–29 Dec  | Scene, decorations, sealing, owner access             |
| 30 Dec     | Arabic and English, reveal screen, link preview       |
| 31 Dec     | Test on real phones and launch release 1              |
| 1–3 Jan    | Release 2                                             |
| 3–5 Jan    | Release 3                                             |
| 6 Jan      | Feature freeze, rehearse the reveal                   |
| 7 Jan      | Reveal 🌟                                             |
| From 9 Jan | Release 4                                             |

If time runs short, cut from the bottom of release 3. Never delay the launch or weaken sealing.

---

## 10. Definition of done (MVP)

- [ ] Create, share, message and reveal work on Android Chrome and iPhone Safari
- [ ] A test proves no message content is returned before the reveal
- [ ] A test proves a non-owner can never read messages
- [ ] Arabic layout is correct right to left
- [ ] Lighthouse mobile performance and accessibility are 90 or higher
- [ ] Privacy page and report button exist

## 11. Open decisions

The defaults below apply unless we change them.

| Question                  | Default                                        |
| ------------------------- | ---------------------------------------------- |
| Name spelling             | Mizwad                                         |
| Who reads messages?       | Owner only                                     |
| Reveal timing             | Midnight Cairo time for everyone               |
| Who checks daily content? | To be named. The fast journey waits until then |
| Holy figures in the art?  | Not in v1                                      |
| Domain                    | Free `*.vercel.app`                            |
