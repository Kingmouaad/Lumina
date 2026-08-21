import { useState } from "react";

export default function Help() {
  const [formSent, setFormSent] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSent(true);
    setTimeout(() => {
      setFormSent(false);
      setEmail("");
      setMessage("");
    }, 4000);
  };

  const faqs = [
    {
      q: "How do I write or edit a story?",
      a: "Click 'Write' in the navigation header to start a new draft. You can add titles, cover images, and category tags, then choose to publish or keep as a draft.",
    },
    {
      q: "How do likes and comments work?",
      a: "Logged-in readers can like stories and leave comments. Each user can like a post or comment once, backed by database constraints.",
    },
    {
      q: "How do I update my profile?",
      a: "Click your avatar in the top right, select 'Your profile', and update your display name, bio, and profile photo.",
    },
  ];

  return (
    <div className="max-w-2xl mx-auto py-16 space-y-12">
      <header className="space-y-3">
        <h1 className="text-4xl font-serif font-bold text-gray-900 leading-tight">
          Help & Contact
        </h1>
        <p className="text-gray-500 font-serif italic text-base">
          Answers to common questions and direct support.
        </p>
      </header>

      <hr className="border-gray-200" />

      {/* ── FAQ ── */}
      <section className="space-y-6">
        <h2 className="text-xl font-serif font-bold text-gray-900">
          Frequently Asked Questions
        </h2>

        <div className="space-y-5">
          {faqs.map((faq, index) => (
            <div key={index} className="space-y-1.5">
              <h3 className="font-bold text-gray-900 text-[15px]">
                {faq.q}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      <hr className="border-gray-200" />

      {/* ── Contact Form ── */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-gray-900">
            Get in touch
          </h2>
          <p className="text-gray-500 text-xs mt-1">
            Have a question or feedback? Send us a brief message.
          </p>
        </div>

        {formSent ? (
          <div className="p-4 rounded-xl bg-[#fae8d2]/60 border border-[#d9a05b]/30 text-gray-800 text-sm">
            Thank you. Your message has been sent.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Your Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:border-[#d9a05b] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Message
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                className="w-full p-3.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:border-[#d9a05b] transition-colors resize-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Send Message
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
