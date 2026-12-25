# Lumina

A blog where people write and read stories about Deen, life, food, ideas and travel, in English or Arabic.
Anyone can read. Members write with autosaved drafts and photos, and they comment and like.

**Live:** https://lumina.benmaltimouaad.com
**Built with:** Next.js 16, React 19, TypeScript, PostgreSQL (Neon), Prisma 7, Better Auth, Zod, Tailwind CSS 4, Cloudflare R2

This README is also a lesson. It explains how the project is built and **why**, using the real code.

- [1. What it does](#1-what-it-does)
- [2. Run it on your computer](#2-run-it-on-your-computer)
- [3. The stack, and why](#3-the-stack-and-why)
- [4. Folder structure](#4-folder-structure)
- [5. Data model](#5-data-model)
- [6. How the parts work together](#6-how-the-parts-work-together)
- [7. One click, traced end to end](#7-one-click-traced-end-to-end)
- [8. SOLID in this project](#8-solid-in-this-project)
- [9. DRY, KISS, Law of Demeter, YAGNI](#9-dry-kiss-law-of-demeter-yagni)
- [10. The move away from Supabase](#10-the-move-away-from-supabase)
- [11. Six decisions](#11-six-decisions)
- [12. Real bugs, and what they teach](#12-real-bugs-and-what-they-teach)
- [13. From an idea to a design](#13-from-an-idea-to-a-design)
- [14. Security in plain words](#14-security-in-plain-words)
- [15. Practise](#15-practise)
- [16. Can you explain it?](#16-can-you-explain-it)

## 1. What it does

| Screen | What you can do |
| --- | --- |
| Home | Read the newest stories, with the newest long one first |
| Topic, search, writer | Browse one topic, search titles, text and writers' names, see all stories of one person |
| Story | Read, like, comment. Delete your own comment |
| Write | Title, topic, cover photo, headings, quotes, lists, links, photos. Drafts save themselves. Preview before you publish |
| Your stories | Views, likes and comments of each story. Edit, unpublish, delete |
| Your profile | Name, short bio, photo. Delete the account with everything in it |

Good to know:

- The first 12 stories come from the first version of the site. Amina Ziani, Yassine Mansouri, Sofia Belkacem and
  Tariq Benali are **invented** writers from that version. Nobody can sign in as them.
- The covers of these 12 stories are **illustrations made with AI**, not photographs of real places or people.
- The site sends no email, so there is no "forgot password" yet.

## 2. Run it on your computer

You need [Node.js 22](https://nodejs.org) or newer and a PostgreSQL database. A free [Neon](https://neon.com) project works.
On Neon, make a separate **branch** for your computer. A branch is a copy of the database that you can break safely.

```bash
npm install                 # 1. download the libraries
cp .env.example .env        # 2. create your settings file. Git ignores it
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
                            # 3. paste the result in .env as BETTER_AUTH_SECRET
npm run db:migrate          # 4. create the tables
npm run db:seed             # 5. add the first 12 stories
npm run dev                 # 6. open http://localhost:3004
```

Before step 4, fill in `.env`. These are **environment variables**: settings that live outside the code, because they
are secret or because they change from one computer to another.

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | The address of your database. Never the live one on your own computer |
| `BETTER_AUTH_SECRET` | A long random text that signs the sign-in cookies |
| `BETTER_AUTH_URL` | The address of the site: `http://localhost:3004` |
| `UPLOAD_DIR` | The folder for photos on your computer. Empty means `./uploads` |
| `PHOTOS_URL`, `PHOTOS_SECRET` | Only online: the address and the secret of the photo worker. Leave both empty on your computer |

### Checks

| Command | What it does |
| --- | --- |
| `npm test` | Fast tests: text format, validation, photo types. No database |
| `npm run test:db` | Makes two members and tests what one can do to the other. Uses `DATABASE_URL`, then removes what it made |
| `npm run typecheck` and `npm run lint` | Find mistakes without running the app |
| `npm run build`, then `npm start` | The production version, on the same port |

### Publish

1. **Photos.** In `photos-worker/`, run `npx wrangler deploy`, then `npx wrangler secret put PHOTOS_SECRET`.
2. **Site.** A Vercel project with every name from the table except `UPLOAD_DIR`.
3. **Database.** `npm run db:migrate` with the live `DATABASE_URL`, before the first visit and after each new migration.

## 3. The stack, and why

| Tool | Job | Why |
| --- | --- | --- |
| Next.js 16 (App Router) | Pages and server code in one project | A page can read the database itself, so there is no separate API to write |
| React 19 | Interface | `useOptimistic` shows a like at once, and takes it back if the server says no |
| TypeScript (strict) | Types | A wrong field name is an error in the editor, not on the live site |
| PostgreSQL on Neon | Stores the data | Relations, transactions, unique keys. Neon adds branches for safe local work |
| Prisma 7 | Talks to Postgres | Typed queries, and **migrations**: files that record each change of the tables |
| Better Auth | Accounts and sessions | Passwords and cookies are easy to get wrong alone |
| Zod | Checks input | One schema gives the check at run time and the TypeScript type |
| Cloudflare R2 | Stores photos | A database is a bad place for big files, and Vercel does not keep files on its disk |
| sharp | Remakes photos | It proves that a file is a picture, and removes hidden details |
| Tailwind CSS 4 | Styles | The style sits next to the markup. The colours are defined once, in `src/app/globals.css` |

There is no state library, no text editor library, no icon library and no animation library. The browser and React were enough.

## 4. Folder structure

```text
src/
  app/                     the pages. A folder is a URL, page.tsx is what you see there
    post/[id]/             [id] is a part of the URL that changes
    stories/[[...topic]]/  double brackets: that part can also be missing (/stories)
    write/[[...id]]/       /write is a new story, /write/<id> is one of yours
    media/[key]/route.ts   sends one photo
    api/auth/[...all]/     the addresses of Better Auth
    globals.css            colours, type, the look of a story
  actions/                 the functions a browser may call to change something
  server/                  everything that touches the database, the session or the photos
  lib/                     small rules without a database: limits, validation, text format
  components/              pieces of pages
prisma/                    schema.prisma, migrations/, the first stories and their photos
photos-worker/             the small Cloudflare program in front of the photo bucket
```

The direction is always the same: `app` and `components` → `actions` → `server` → database. `lib` can be used by all of
them and knows none of them.

Files in `src/server` start with `import "server-only";`. If a browser component imports one by mistake, the build stops.
**A rule that the computer checks is better than a rule that you must remember.**

## 5. Data model

```text
User ──< Post ──< Photo          ──<  means "one has many"
  │        ├────< Comment ──< CommentLike
  │        └────< PostLike
  └────< Session, Account        (Better Auth)
```

### Choices worth learning from

**A draft is a story without a date.** There is no `status` column.

```prisma
// prisma/schema.prisma
  publishedAt  DateTime?
```

`publishedAt` is empty (`null`) for a draft. One column answers two questions: "is it online?" and "since when?". With
`status` **and** `publishedAt`, they could disagree one day: status "published", but no date. Make wrong data impossible,
and you do not have to repair it.

**A like has no id of its own.**

```prisma
// prisma/schema.prisma
  @@id([userId, postId])
```

The pair is the key. The database refuses a second like from the same person, even if two requests arrive at the same moment.

**Deleting goes down the tree.** `onDelete: Cascade` means: when a user is deleted, their posts, comments and likes go too.
But photo **files** are not in the database, so `beforeDelete` in `src/server/auth.ts` removes them.

**An index for each real question.** An index is like the index of a book: the database finds rows without reading them all.
`@@index([topic, publishedAt(sort: Desc)])` exists because the topic page asks "stories of this topic, newest first".

## 6. How the parts work together

React has two kinds of components here.

- A **Server Component** runs on the server and sends finished HTML. It can read the database. This is the default.
- A **Client Component** starts with `"use client"`. It also runs in the browser, so it can react to clicks and typing.

The story page (`src/app/post/[id]/page.tsx`) is a Server Component. It loads the story and gives small pieces of data to
the few parts that need clicks: `LikeButton`, `Comments`, `ViewCounter`. The words of the story need no JavaScript.

The editor (`src/components/editor.tsx`) is the opposite: it changes at every key, so it is a Client Component. It keeps
the words in `useState` to show them, and in a `useRef` for saving:

```ts
// src/components/editor.tsx
  // Saves read these when they start, so a slow save never sends old words.
  const latest = useRef(firstStory);
```

**Why both?** State belongs to one drawing of the screen. A save that starts later would still see the words of the old
drawing. A ref is a box that always holds the newest value, and changing it does not draw the screen again.

**What does the URL hold?** The topic, the page number and the search words. So you can share a search, the Back button
works, and a refresh loses nothing. Ask yourself for each piece of state: "should a link to this page include it?"

## 7. One click, traced end to end

You have a draft and press **Publish**.

1. **Component.** `publish()` in `src/components/editor.tsx` calls `save(true)`. Saves wait in a queue, one at a time. Two
   first saves at the same moment would make two stories.
2. **Server Action.** `saveStory` in `src/actions/stories.ts` starts with `"use server"`, so the browser can call it like a
   function. In reality it is a POST request. **Anyone can imitate that request**, so from here nothing is trusted.
3. **Who are you?** `requireUser()` reads the session cookie. No session: go to `/sign-in`.
4. **Is the input good?** Publishing uses the strict schema, saving a draft uses the soft one:

   ```ts
   // src/actions/stories.ts
     const story = (publish === true ? publishSchema : draftSchema).safeParse(input);
     if (!story.success) return fail(firstError(story.error));
   ```

5. **Too fast?** `allow("save", user.id)` counts the tries of this member.
6. **Is it yours?** `saveStory` in `src/server/posts.ts` asks for the story **and** its author in one question:

   ```ts
   // src/server/posts.ts
         const post = await tx.post.findFirst({ where: { id: postId, authorId: userId }, select: { publishedAt: true } });
         if (!post) throw new StoryError("That story is no longer here");
   ```

7. **One transaction.** The story is saved, then its photos are tied to it. A **transaction** means all or nothing: if one
   photo belongs to someone else, the story is not saved either.
8. **Clean up.** Photos that are no longer in the story are deleted.
9. **Back.** The action returns `{ ok: true, data: id }`, and the browser opens `/post/<id>`. If something was wrong, it
   returns `{ ok: false, error }` and the editor shows the message. Your words stay on the screen.

Only two kinds of errors reach the reader: `StoryError` and `PhotoError`. Their messages were written for people. Any other
error is thrown again, so the reader sees a general page and the details stay in the server log.

## 8. SOLID in this project

SOLID is five rules, first written for classes. This code uses functions, but the ideas still help.

### S: Single responsibility, one reason to change

`src/lib/markup.ts` turns text into data. `src/components/story-body.tsx` turns data into elements. The first changes if the
*writing rules* change, the second if the *look* changes.

- **Without it:** to test "is this line a heading?", you would have to draw a page.

### O: Open for extension, closed for modification

```ts
// src/server/rate-limit.ts
const RULES = {
  save: { max: 60, seconds: 60 },
  newStory: { max: 20, seconds: 3600 },
```

A new limit is one new line in this table. The function `allow` does not change.

- **Without it:** `if (action === "save") … else if (action === "photo") …`, longer every month.

### L: Liskov substitution, a replacement must keep the promise

`src/server/storage.ts` has two photo stores: a folder on your disk, and R2. The promise is written in the interface:

```ts
// src/server/storage.ts
  /** null when there is no such photo */
  read(key: string): Promise<Uint8Array<ArrayBuffer> | null>;
```

The disk normally throws an error for a missing file. `diskStorage` catches that error and returns `null`, because R2 does too.

- **Without it:** a missing photo gives a "not found" page on one computer and a crash on the other.

### I: Interface segregation, ask only for what you use

```ts
// src/components/story.tsx
  story: Pick<StoryCard, "coverKey" | "coverAlt">;
```

`CoverPhoto` needs two fields, so it asks for two. That is why both a small card and a full story can use it.

### D: Dependency inversion, depend on a role and not on a detail

`src/server/photos.ts` uses `photoStorage.save(...)`. It does not know if that is a disk or R2. One line at the end of
`src/server/storage.ts` decides. This is why you can work on photos without a Cloudflare account.

## 9. DRY, KISS, Law of Demeter, YAGNI

**DRY (don't repeat yourself).** The browser and the server must agree on "a title has at most 140 characters". The number
lives once, in `src/lib/limits.ts`. DRY is about **knowledge**, not about lines that look the same.

**KISS (keep it simple).** Search is an ordinary database question, `contains` in `listStories`. No search service. It is
right for hundreds of stories, and it would be wrong for a million.

**Law of Demeter (talk to your neighbours, not to strangers).** `src/app/search/page.tsx` calls `listStories({ q }, { page })`. It
does not know Prisma. If the tables change, one file changes, not every page.

**YAGNI (you aren't gonna need it).** There is no admin page to manage topics. There are five topics, and they have not changed.

### When two principles disagree

The home page shows the first two stories in two different ways. DRY says: make one `StoryCard` with options for both. KISS says: write two pieces of markup. Here KISS won, in `src/app/page.tsx`. A card with `big`, `fullScreen` and
`dark` options is harder to read than two clear blocks. The lists, which really are the same everywhere, share one
`StoryTile`.

## 10. The move away from Supabase

The first version of Lumina was a React app made with Vite. The browser talked **directly** to a Supabase database.

```text
Before                                   After
browser ── query ──► database            browser ── "publish this" ──► server ── query ──► database
           rules inside the database               rules in src/actions and src/server
```

### How can a browser talk to a database safely?

With **row-level security** (RLS): rules inside Postgres, checked for every row. The old project had rules like this one:

```sql
CREATE POLICY "users delete own comments" ON public.comments
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
```

So the old browser code could say "delete the comment with this id", without naming the owner, and the database protected
it. That is a real and good technique. The same check now lives in the query:

```ts
// src/server/comments.ts
  const { count } = await db.comment.deleteMany({ where: { id, authorId: userId } });
```

### Why change, then?

- **A request became an intention.** Before, the browser sent queries. Now it says "publish this story", and the server
  decides what that means. Rules such as "at most 6 comments a minute" or "this must be a real photo" need a place to run.
- **Several steps can be one step.** To like a post, the old browser code looked for a like, then added or changed it.
  Between two requests, anything can happen. Now it is one call.
- **The first page has words in it.** Before, the server sent an empty page and the browser loaded the stories after. Now the
  HTML arrives with the text, which is better for search engines and slow phones.
- **One place to read the rules.** Code, tests and rules are in one repository, and TypeScript checks them.

### What it costs

- There is a server to run, and each new function **must** ask "who are you?" and "is it yours?". RLS protects a table even
  when a developer forgets. Our protection is `src/server/permissions.db.ts`, which tests it.
- Supabase gave accounts, database and file storage in one place. Now there are three services to set up.

RLS is the better choice when several apps, or people with SQL access, use the same database. You can also use both.

### How the data was moved

1. **Read, do not touch.** The public posts were read from the old project. Nothing was changed or deleted there.
2. **Choose.** 12 stories moved. One test post ("xxxx") did not. Accounts, passwords, comments and likes did not move
   either: they belong to other people. View counts start again at zero.
3. **Clean.** Categories were a table and became the `Topic` enum (a fixed list of allowed values). Pictures became WebP files.
4. **Write it as code.** `prisma/seed-data.ts` holds the texts and `prisma/seed.ts` adds them. The stories kept their old ids.
5. **Make it safe to repeat.** The script looks before it adds. You can run it twice and get 12 stories, not 24.
   This is called **idempotent**: doing it again changes nothing.
   Later the covers changed. `prisma/refresh-covers.ts` gives them to a database that already has the stories. Each picture
   gets a **new name**, because browsers may keep a photo for a year. It skips a story whose cover someone has changed.
6. **Keep old links alive.** `next.config.ts` sends `/category?c=food` to `/stories/food`, and `/auth/login` to `/sign-in`.

Try it first on a copy, then on the live database. Here the Neon branch `dev` came first.

## 11. Six decisions

A decision is not "good" or "bad". It fits a situation, and it has a price.

### 1. Stories are text with marks, not HTML

- **Problem.** Writers want headings, quotes and photos.
- **Options.** A) A rich editor that stores HTML. B) Plain text with marks, like `## Heading`.
- **Chosen: B.** User HTML can carry a script. You must clean it perfectly, for ever. Our text never becomes an HTML string.
- **It costs.** Writers see the marks while they type. A toolbar and a preview help.
- **A is better** when writers need tables, colours or comments inside the text.

### 2. Drafts save themselves, published stories do not

- **Problem.** Nobody wants to lose words. But readers must not see half a sentence.
- **Options.** A) Save everything at once. B) Autosave drafts only. C) Keep a second, hidden copy of each published story.
- **Chosen: B.** The browser asks before you leave with unsaved changes.
- **It costs.** If the browser crashes while you edit a published story, those changes are lost.
- **C is better** when people edit long published texts for days.

### 3. Topics are in the code, not in a table

- **Problem.** Five topics, which appear in the menu, on the home page and in the editor.
- **Options.** A) A table and an admin page. B) An enum and a list in `src/lib/topics.ts`.
- **Chosen: B.** They almost never change, and TypeScript can check every use of a name.
- **It costs.** A new topic needs a migration and a new release.
- **A is better** when editors add topics alone.

### 4. Photos go through our server

- **Problem.** A photo must get from a phone to the bucket (the folder in the cloud).
- **Options.** A) The browser sends it straight to R2 with a signed address. B) It goes through a Server Action.
- **Chosen: B.** The server remakes each photo before anyone can see it.
- **It costs.** The server does heavy work, and Vercel refuses requests over 4.5 MB. So `src/lib/shrink-photo.ts` makes the
  photo smaller in the browser first.
- **A is better** for video or original files.

### 5. Rate limits are counted in Postgres

- **Problem.** A **rate limit** says how often someone may do something. The counter must live somewhere.
- **Options.** A) In memory. B) In Postgres. C) In Redis, a very fast store.
- **Chosen: B.** On Vercel there can be many copies of the server. Each has its own memory, so A would count wrong.
- **It costs.** One more database write for each action.
- **C is better** with a lot of traffic.

### 6. A like says "liked", not "change it"

- **Problem.** People click twice. Networks send things twice.
- **Options.** A) "Flip my like." B) "My like is: on."
- **Chosen: B.** Send "on" three times, and it is on. Send "flip" twice by accident, and the like is gone.
- **It costs.** Almost nothing: the browser must say which state it wants.
- **A is fine** only when a message can never arrive twice. That is rare.

## 12. Real bugs, and what they teach

These happened while this version was built.

### Every old story said "This page is not here"

- **Symptom.** The home page worked. A click on some stories gave the not-found page. There was no error anywhere.
- **Finding it.** The first clue was only a number: the story page was 900 pixels high in an automatic test, and far too
  short. The screenshot showed the not-found page. The story was in the database, so something refused the **id** before the query.
- **Cause.** The old ids look like `b1111111-1111-1111-1111-111111111111`. They have the shape of a UUID, but one
  digit inside does not follow the standard. Zod 4 checks that digit, and `z.uuid()` said no.
- **Fix.** One word, in `src/lib/schemas.ts`, and a test so that it cannot come back:

  ```ts
  // src/lib/schemas.ts
  export const idSchema = z.guid();
  ```

- **Lesson.** Test with the **old** data, not only with data that your new code made. And look at the page: "no errors in the
  console" does not mean "it works".

### Three tests failed, and the app was right

- **Symptom.** "Dashboard needs sign-in", "draft hidden from another member" and "empty search" failed in the browser test.
- **Finding it.** The test looked at the page once, immediately. But Next.js **streams**: it sends the loading shape first and the
  content after. The test read the loading shape.
- **Fix.** The test now waits for the text it expects. The app did not change.
- **Lesson.** When a test fails, ask two questions: "is the code wrong?" and "is the test wrong?". Prove the answer. Never
  just run it again until it is green.

### The last words of a draft could be lost

- **Symptom.** None yet. This one was found by reading the code and asking "what if I leave now?".
- **Cause.** Autosave waits 1.5 seconds after the last key. If you clicked a link before that, the timer was cancelled. The
  browser's own warning (`beforeunload`) only comes when the whole page closes, not for links inside a React app.
- **Fix.** When the editor goes away, it saves the draft one last time. For a published story, it asks first.
- **Lesson.** For every timer, ask what happens if the user is faster.

### The Arabic title was on the right, the date on the left

- **Symptom.** Seen in a screenshot of an Arabic story.
- **Cause.** `dir="auto"` finds the direction of **one** text from its first letters. The date line is English, so it stayed left.
- **Fix.** The box around both now follows the title, in `src/app/post/[id]/page.tsx`.
- **Lesson.** Support for Arabic is not one switch. Test with real Arabic, and look.

### 1500 lint errors that were not ours

- **Symptom.** The linter (a tool that looks for mistakes) found about 1500 problems in a new project.
- **Cause.** The old `dist/` folder, made by Vite, was still there. The linter was reading generated code.
- **Fix.** Delete the folder.
- **Lesson.** Read **where** the errors are before you read what they say.

### A limit that is still there

Open `/post/abc`. You see "This page is not here", but the server answers with code 200 (fine) and not 404 (not found). The
loading shape was already sent, and the code goes first. People see the right page. It is written here because honest
notes help the next developer, who may be you.

## 13. From an idea to a design

Good design is a chain of reasons. This is the second design of this site, and the first one teaches as much as the second.

**What went wrong the first time.** Each of the five topics had its own colour: dark blue, light blue, yellow, green, pink. The
idea sounded good ("each topic is an hour of the sky"), but nobody who opened the page could see it. They saw five loud colours
that fought with the photos. **An idea that you must explain is not working yet.**

1. **Look at good work, and name what it does.** Before the second design I looked at magazine and blog sites on Awwwards. Do not copy a
   page. Write down the *reason* it works:

   | Site | What it does | What Lumina took |
   | --- | --- | --- |
   | [The Fold](https://thefold.news/) | One narrow serif, enormous, and almost no colour | Titles that fill the screen |
   | [Julie Cate Christman](https://www.juliecate.com/) | Photos in very different sizes, with a lot of empty space | `StoryWall`: a wide photo beside an upright one |
   | [Emergence Magazine](https://emergencemagazine.org/) | A photo fills the whole screen, with its title on it | The second story on the home page |
   | [Aardvark Book Club](https://aardvarkbookclub.com/) | Its list of genres is a wall of huge words | The five topics on black |

2. **Find one idea in the name.** In Latin, *lumina* means "lights", and also "windows". So the logo is an arched window and
   the light it throws on the floor. Together they make an **L** (`src/components/logo.tsx`). It is two simple shapes, so it still
   works at 16 pixels.
3. **Let the idea move.** Photos open like a window (`.opens` and `.widens` in `src/app/globals.css`). It is one movement, used in few
   places. It stops when someone asks their system for less motion (`prefers-reduced-motion`).
4. **Use colour like money.** The page is black and white, with one colour:

   ```css
   /* src/app/globals.css */
   --light: #ffb700;
   ```

   It only means light: the logo, the line under a link, how far you have read. The photos bring all the other colours, and
   nothing fights with them.
5. **Choose type for a job.** *Imbue* for titles: it is narrow, so a long title can be very big. *Literata* for reading: it was
   made for long texts on screens. *Schibsted Grotesk* for buttons and labels: it was drawn for a news company. *Noto Naskh* for Arabic.
6. **Show what matters by size.** The first title is about ten times bigger than its text. If everything is equally big,
   nothing is important.
7. **Change the rhythm.** White, black, white, black. A wide photo, then a narrow one. A long page needs surprises, like music.
8. **Make reading comfortable.** The text column is at most 690 pixels wide. If a line is too long, the eye loses the next
   one. The space between lines is 1.72 times the letter size, and 2 for Arabic, which has marks above and below.
9. **Remove.** For each thing on the page, ask: "what does the reader lose without it?" The five colours were the biggest thing
   that could go.

## 14. Security in plain words

| The danger | The protection | Where |
| --- | --- | --- |
| Someone changes a story that is not theirs | Each write query names the author. Hidden buttons are only for comfort | `src/server/posts.ts`, `src/server/comments.ts` |
| Someone reads a draft | A draft is found only by its author, and is never in lists or search | `getStory` and `listStories` in `src/server/posts.ts` |
| Someone calls the server without our page | Each action that changes your data asks who you are and checks the input | `src/actions/stories.ts`, `src/actions/profile.ts` |
| A story contains a script | Text becomes data, then React elements. Never HTML | `src/lib/markup.ts`, `src/components/story-body.tsx` |
| A file only pretends to be a photo | We look at its first bytes, then remake the picture | `src/lib/image-type.ts`, `src/server/photos.ts` |
| A photo tells where you live | Phone photos can hide the place inside the file. Remaking the picture removes it | `preparePhoto` in `src/server/photos.ts` |
| A strange file name reads other files (`../../.env`) | Only names that our server could have made are allowed | `readPhoto` in `src/server/photos.ts` |
| Someone opens the photo bucket directly | It is private. The worker wants a secret | `photos-worker/index.js` |
| Someone tries many passwords | 10 tries in 5 minutes | `src/server/auth.ts` |
| A robot posts all day | A limit for each kind of write | `src/server/rate-limit.ts` |
| A stolen database shows passwords | Only a **hash** is stored: a text you can check, but not turn back | Better Auth, set up in `src/server/auth.ts` |
| A link signs you in, then sends you to a false site | After sign-in we only go to addresses inside this site | `safeNext` in `src/components/auth-form.tsx` |
| Another site shows ours in a frame to steal clicks | A header that forbids it | `next.config.ts` |

One honest detail: the photo of a **draft** can be seen by a person who knows its address. The address has a random name
that nobody can guess. For private photos of clients or patients, that would not be enough.

## 15. Practise

Make a branch first: `git switch -c practise`. Predict what will happen, then try. The prediction is where you learn.

1. **Easy: change a limit.** Let comments have only 500 characters.
   *Start:* `src/lib/limits.ts`. *It works when* a comment of 501 characters is refused, also when you remove `maxLength` from the
   field with the browser tools. *Think:* why did you change only one file?
2. **Easy: another light.** Change the one colour of the site.
   *Start:* `--light` in `src/app/globals.css`. *It works when* the logo, the links and the reading line all change. *Think:* the light is
   never used for text on white. Why? *Hint:* look for "contrast checker" and aim for 4.5 or more.
3. **Easy to medium: break the lock.** In `deleteStory`, remove `authorId: userId` from the `deleteMany` line.
   *Start:* `src/server/posts.ts`. *It works when* `npm run test:db` fails, and you can say which line of the test noticed. Put it back.
4. **Medium: a horizontal line.** Let `---` alone on a line become a line between two parts of a story.
   *Start:* `src/lib/markup.test.ts`: write the test first. *It works when* your test is green and the preview shows the line. *Hint:*
   TypeScript will show you the other file, because `Block` got a new type.
5. **Medium: sort by likes.** Add "Newest" and "Most liked" to the topic page.
   *Start:* `listStories` in `src/server/posts.ts`. *It works when* the choice is in the URL and page 2 keeps it. *Hint:* Prisma can order by
   the `_count` of a relation.
6. **Medium to hard: edit a comment.** Only its writer can, and readers see "edited".
   *Start:* `prisma/schema.prisma`, then follow section 7 step by step. *It works when* you added a test to
   `src/server/permissions.db.ts` where the second member tries, and fails.
7. **Hard: replies.** Let a comment answer another comment, one level deep.
   *Start:* `prisma/schema.prisma`. *Think first, on paper:* what happens to the replies when the first comment is deleted? *It works
   when* a reply to a reply is refused by the **server**, not only by the page.
8. **Hard: forgot password.** *Start:* `src/server/auth.ts` and the Better Auth documentation. You need a service that sends email.
   *It works when* a link works once and stops after one hour. *Think:* what should the page say when the email does not exist, and why?

## 16. Can you explain it?

Answer out loud before you open an answer. If you cannot say it simply, read that section again.

<details>
<summary>1. What is the difference between authentication and authorization? Show both here.</summary>

Authentication is "who are you?": `requireUser()` reads the session. Authorization is "may you do this?": the query contains
`authorId: userId`. A signed-in person passes the first and can still fail the second.
</details>

<details>
<summary>2. You hide the Edit button for other people. Why is that not enough?</summary>

The button only sends a request, and anyone can send the same request without the button. The server must check. In the
browser test, a second account repeated the exact save request of the first one, and the server refused it.
</details>

<details>
<summary>3. Why did you leave Supabase? Is row-level security bad?</summary>

No, it is good. I wanted rules that are more than "is this row yours": limits, photo checks, several writes in one
transaction. Those need a server. When a server is there anyway, I prefer one place for the rules. The price is that I must
test the permissions myself.
</details>

<details>
<summary>4. How do you stop a story from running a script in the reader's browser?</summary>

That attack is called XSS. The story is stored as text. A parser turns it into data, and React creates elements from the data.
React writes text as text, so `<script>` is only letters on the page. Links must start with `http://` or `https://`.
</details>

<details>
<summary>5. What happens if two "publish" requests arrive at the same time?</summary>

In one editor they cannot: saves wait in a queue. From two tabs, the last one wins, because both belong to the same writer. An
old tab with autosave cannot overwrite a published story: the server refuses a draft save for a story that is online.
</details>

<details>
<summary>6. Why is the rate limiter one SQL statement and not "read, then write"?</summary>

With two steps, ten requests can all read "5" before any of them writes "6", and all ten pass. This is a **race condition**. One
`INSERT … ON CONFLICT DO UPDATE` is atomic: the database handles them one by one. The test sends 10 comments together, and
exactly 6 are allowed.
</details>

<details>
<summary>7. What would break first with 100,000 stories?</summary>

Search. `contains` reads every row, because a normal index cannot help with words in the middle of a text. I would add a
Postgres text index. Next, page 5,000 of a list: `skip` still counts all the rows before it. I would continue "after this
story" instead, which is called cursor pagination.
</details>

<details>
<summary>8. How do you know that it works?</summary>

Three levels. Fast tests for pure rules (`npm test`). Tests with a real database for permissions (`npm run test:db`). And a real
browser with two accounts: sign up, write with photos, edit, comment, search, try to break in, delete. Each level finds
other mistakes. The "old stories are missing" bug was only visible in the browser.
</details>
