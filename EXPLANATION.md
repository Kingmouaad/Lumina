# Lumina — what's in `lib/`, what's in `config/`, and why it's erroring

## 0. The one fact that explains everything

**This project is a plain Vite SPA.** `main.tsx` → `createBrowserRouter` → `createRoot`. There is **no server**. No Node process runs your code in production — the browser downloads JS files and runs them.

Keep that in your head. Half the errors below come from code that assumes a server exists.

---

## 1. `src/lib/supabase/` — the two files

### `supabase.client.ts` — the one you actually need

```ts
export const supabaseBrowser = () =>
  createBrowserClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
```

- Runs **in the browser**.
- Stores the auth session in **cookies/localStorage** so a refresh keeps the user logged in.
- `import.meta.env.*` = Vite's way of injecting env vars at build time. Only vars prefixed `VITE_` get exposed (Vite refuses the rest so you can't leak a secret key by accident).
- The publishable/anon key is *meant* to be public. Your real security is **Row Level Security (RLS)** policies in Supabase, not key secrecy. Say it out loud once: RLS is the security, not the key.

### `supabase.server.ts` — **you do not need this file**

```ts
createServerClient(process.env.SUPABASE_URL!, ...)   // ← process doesn't exist in a browser
cookies: { getAll() { ...request.headers.get("Cookie") } }  // ← there is no incoming Request
```

Why it exists: you followed a Supabase SSR guide. `createServerClient` is for **Next.js / Remix / React-Router-v7-in-framework-mode**, where a Node server receives an HTTP `Request`, reads the auth cookie off it, and renders HTML before the browser sees anything. That server exists in those setups. It does not exist here.

**Why a "server" client exists at all** (worth learning, even though you don't need it): on a server there's no shared browser storage, so the session has to be re-read from the incoming request's `Cookie` header on *every single request*, and any refreshed token has to be written back via `Set-Cookie` on the response. That's exactly the `getAll` / `setAll` pair in your file. Client-side, the SDK just talks to localStorage and none of that plumbing is needed.

**Delete it.** Add it back the day you migrate to React Router framework mode or Next.js.

---

## 2. Why you're getting errors — concrete list

### 2.1 `Cannot find name 'process'` (supabase.server.ts:7,8)
`process` is a Node global. Browser TS config doesn't have it. Root cause is not "missing @types/node" — it's that **this file shouldn't be in a browser bundle**. Deleting the file fixes it. (Installing `@types/node` would silence TypeScript and still crash at runtime — the classic wrong fix.)

### 2.2 Your env file is named `local.env` — **Vite never reads it**
Vite loads, in order: `.env`, `.env.local`, `.env.[mode]`, `.env.[mode].local`. `local.env` matches none of them. So today `import.meta.env.VITE_SUPABASE_URL` is `undefined` and `createBrowserClient` throws `supabaseUrl is required`.

Fix: rename to `.env.local`, and make sure `.gitignore` has `.env.local`.

### 2.3 Env var names don't match
`local.env` defines `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`, but `supabase.server.ts` reads `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` (no prefix). Another symptom of the same root cause: server code in a client project.

### 2.4 `postsupabaserepository.ts` — the biggest block of errors
Three separate problems:
- **Missing imports**: it uses `Post` and `User` but imports neither. Add `import type { Post } from "../../types"` and `import type { User } from "@supabase/supabase-js"`.
- **Empty method bodies**: a method declared `Promise<Post[]>` that returns nothing is a type error (`TS2355`). Either implement it or `throw new Error("not implemented")` as a placeholder — an explicit throw satisfies the type checker *and* tells you loudly if you call it too early.
- **Not exported**: `class PostSupabaseRepository` → nothing can import it, hence "declared but never used".

### 2.5 `RootLayout.tsx` — `Header` has no default export
`Header.tsx` exports a named component; `RootLayout` does `import Header from ...`. Pick one convention for the whole project (named exports are the safer default — typos become errors instead of `undefined`) and stick to it.

### 2.6 `types.ts` — two silent landmines
- `Content: String` — capital `S`. `String` is the wrapper object, `string` is the primitive. Always lowercase.
- Casing is inconsistent (`Title`, `Content`, `Status` vs `author`, `views`). These fields must match your Postgres column names exactly, or every `select()` returns `undefined` and you'll debug it for an hour. Postgres defaults to lowercase — pick `snake_case` everywhere and match it.

---

## 3. `src/config/data-source.ts` — the empty file

Right now it's **empty (0 bytes)**. Here's the idea it was created for, and whether you should keep it.

### The pattern you're building
Look at your `data/repository/` folder:

```
auth/  authrepository.ts          ← the interface (the contract: "what can be done")
       authsupabaserepository.ts  ← implementation via Supabase
       auhapirepository.ts        ← implementation via a REST API   (typo: "auh" → "auth")
post/  PostRepository.ts          ← interface
       postsupabaserepository.ts  ← Supabase impl
       postapirepository.ts       ← REST impl
```

This is the **repository pattern**. The rest of your app (components, routes) never imports Supabase. It imports the *interface*. That's the whole point: swap Supabase for a REST API later by changing one line, and no component changes.

`data-source.ts` is that one line — the switch that decides which implementation the app gets:

```ts
import type { PostRepository } from "../data/repository/post/PostRepository";
import { PostSupabaseRepository } from "../data/repository/post/postsupabaserepository";

export const postRepository: PostRepository = new PostSupabaseRepository();
```

Then a component does `import { postRepository } from "@/config/data-source"` and calls `postRepository.getPosts()` — with zero idea Supabase exists.

### My honest advice (teacher hat off, senior-dev hat on)

You have **six repository files for one app that talks to exactly one backend: Supabase.** The `*apirepository.ts` files are empty and always will be. An interface with one real implementation is not abstraction — it's two files to edit every time you add a method, for a flexibility you'll never use.

The lazy, correct version for right now:

```
src/data/posts.ts   →  export async function getPosts() { ... supabase call ... }
src/data/auth.ts    →  export async function login() { ... }
```

Plain functions. Delete `data-source.ts`, delete the interfaces, delete the empty `*apirepository.ts` files. If you ever genuinely add a second backend, *that's* the day you extract an interface — and it'll take twenty minutes because the call sites are already in one place.

If this project is a learning exercise specifically about the repository pattern, then keep it — but fill in `data-source.ts` as shown above and delete the empty `*apirepository.ts` files, because a file that exists but does nothing is worse than no file.

---

## 4. Fix order (do these top to bottom)

1. `rm src/lib/supabase/supabase.server.ts` — kills 2 errors, removes a whole class of confusion.
2. Rename `local.env` → `.env.local`, confirm `.env.local` is in `.gitignore`.
3. Decide section 3: plain functions (recommended) **or** fill in `data-source.ts` and delete the empty api-repository files.
4. Fix `types.ts`: `String` → `string`, unify casing to match your actual DB columns.
5. Implement or `throw new Error("not implemented")` in `postsupabaserepository.ts`, and `export` the class.
6. Fix the `Header` import/export mismatch in `RootLayout.tsx`.
7. `npx tsc -b --noEmit` until clean.

---

## 5. The takeaway to remember

> Browser code and server code are different worlds. `import.meta.env` + `createBrowserClient` is your world. `process.env` + `createServerClient` is a world you don't have yet. Copying from an SSR tutorial into a Vite SPA is how `process is not defined` finds you.

And: **abstract after the second case, not before the first.**
