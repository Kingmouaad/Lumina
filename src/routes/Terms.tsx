export default function Terms() {
  return (
    <article className="max-w-2xl mx-auto py-16 space-y-10">
      <header className="space-y-3">
        <h1 className="text-4xl font-serif font-bold text-gray-900 leading-tight">
          Terms of Service
        </h1>
        <p className="text-gray-500 font-serif italic text-base">
          Guidelines and terms for using the Lumina publishing platform.
        </p>
      </header>

      <hr className="border-gray-200" />

      <div className="space-y-6 text-gray-800 text-[16px] leading-[1.85]">
        <p>
          By using Lumina, you agree to respect our community standards and the intellectual property of fellow writers.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-serif font-bold text-gray-900">
            Publishing Rights
          </h2>
          <p className="text-gray-600">
            You retain all rights and ownership to the content you create and publish on Lumina. You grant Lumina a license to display your public posts to readers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-serif font-bold text-gray-900">
            Platform Conduct
          </h2>
          <p className="text-gray-600">
            Do not post content that violates copyright, contains malware, or promotes harassment and hate speech.
          </p>
        </section>
      </div>
    </article>
  );
}
