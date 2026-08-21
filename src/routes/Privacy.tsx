export default function Privacy() {
  return (
    <article className="max-w-2xl mx-auto py-16 space-y-10">
      <header className="space-y-3">
        <h1 className="text-4xl font-serif font-bold text-gray-900 leading-tight">
          Privacy Policy
        </h1>
        <p className="text-gray-500 font-serif italic text-base">
          How we handle and respect your personal data.
        </p>
      </header>

      <hr className="border-gray-200" />

      <div className="space-y-6 text-gray-800 text-[16px] leading-[1.85]">
        <p>
          At Lumina, we believe reading and writing should remain private. We do not sell personal data, track users across the web, or place third-party advertising trackers on our pages.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-serif font-bold text-gray-900">
            Information We Store
          </h2>
          <p className="text-gray-600">
            We store basic authentication information (your email and name) and the content you create (drafts, published articles, and comments).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-serif font-bold text-gray-900">
            Ownership and Deletion
          </h2>
          <p className="text-gray-600">
            You own everything you write on Lumina. You may export, modify, or permanently delete your stories and your entire account at any time.
          </p>
        </section>
      </div>
    </article>
  );
}
