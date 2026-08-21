import { Link } from "react-router";

export default function About() {
  return (
    <article className="max-w-2xl mx-auto py-16 space-y-12">
      {/* ── Title & Intro ── */}
      <header className="space-y-4">
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-gray-900 leading-tight">
          About Lumina
        </h1>
        <p className="text-lg text-gray-500 font-serif italic">
          A calm home for long-form writing.
        </p>
      </header>

      {/* ── Cover Image ── */}
      <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-gray-100 border border-gray-200 shadow-xs">
        <img
          src="https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80"
          alt="Writing workspace"
          className="w-full h-full object-cover"
        />
      </div>

      {/* ── Editorial Prose ── */}
      <div className="space-y-6 text-gray-800 text-[17px] leading-[1.9]">
        <p className="first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-[#d9a05b] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.8]">
          Lumina was created as a quiet counterweight to the hurried pace of modern feeds. In an era where most content is engineered for brief distraction and instant reaction, we wanted a space dedicated to depth, nuance, and the timeless craft of writing.
        </p>

        <p>
          Here, writing is not optimized for algorithms or sensationalism. There are no intrusive pop-ups, autoplay videos, or cluttered sidebars. Instead, we focus on generous whitespace, calm typography, and an interface that lets ideas breathe.
        </p>

        <blockquote className="border-l-2 border-[#d9a05b] pl-6 my-8 italic font-serif text-xl text-gray-700">
          &ldquo;In a world of infinite noise, quiet clarity is the ultimate luxury.&rdquo;
        </blockquote>

        <p>
          Whether you are exploring gastronomy, reflections on faith, travels through desert valleys, or personal essays on everyday life, Lumina belongs to anyone who believes words still matter.
        </p>
      </div>

      {/* ── Simple Sign-off & Links ── */}
      <div className="border-t border-gray-200 pt-8 flex items-center justify-between">
        <p className="text-xs text-gray-500 font-medium">
          Read in good light.
        </p>
        <Link
          to="/write"
          className="text-xs font-bold text-gray-900 hover:text-[#d9a05b] transition-colors"
        >
          Write a story →
        </Link>
      </div>
    </article>
  );
}
