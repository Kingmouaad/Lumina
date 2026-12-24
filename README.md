# Lumina

A blog for long-form writing: read, search and filter posts, sign in to write, like and comment.

Live: https://lumina-zeta-livid.vercel.app

## Stack

React 19, TypeScript, Vite, React Router 7 (data router, client-side only), Tailwind CSS 4, and Supabase for the database and auth. Hosted on Vercel.

## Run locally

```sh
npm install
npm run dev
```

Create `.env.local` first, with the values from your Supabase project:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

`npm run build` type-checks and builds to `dist/`, `npm run preview` serves that build, `npm run lint` runs ESLint.

## Database

`supabase_schema.sql` adds the `likes`, `comments` and `comment_likes` tables with their row-level security policies, and the functions for counting views and deleting an account. It does not create the `users`, `posts` and `categories` tables; those must already exist.

## Structure

- `src/main.tsx`: routes
- `src/routes/`: pages; `RootLayout.tsx` holds the layout, the loading skeletons and the root loader
- `src/data/`: Supabase queries for posts, comments and auth
- `src/components/`: cards, skeletons, header, footer, comments
- `vercel.json`: sends every path to `index.html` so client routes work on refresh
