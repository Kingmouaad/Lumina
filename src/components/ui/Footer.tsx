import { NavLink } from "react-router";

const columns = [
  {
    title: "Explore",
    links: [
      { to: "/", label: "Home" },
      { to: "/category/ideas", label: "Ideas" },
      { to: "/category/food", label: "Food" },
      { to: "/category/travel", label: "Travel" },
      { to: "/category/living", label: "Living" },
    ],
  },
  {
    title: "Lumina",
    links: [
      { to: "/about", label: "About" },
      { to: "/writers", label: "Writers" },
      { to: "/careers", label: "Careers" },
      { to: "/press", label: "Press" },
    ],
  },
  {
    title: "Support",
    links: [
      { to: "/help", label: "Help center" },
      { to: "/guidelines", label: "Guidelines" },
      { to: "/contact", label: "Contact" },
      { to: "/status", label: "Status" },
    ],
  },
];

const Footer = () => {
  return (
    <footer className="bg-[#f5f1ea] pt-14 text-[15px] px-[20%]">
      <nav className="flex flex-wrap justify-between gap-12 pb-10">
        <div className="max-w-xs">
          <div className="flex items-center gap-3">
            <span className="h-4 w-4 rounded-full bg-[#d9a05b]" />
            <span className="text-xl font-bold tracking-wide">Lumina</span>
          </div>
          <p className="mt-5 text-gray-500">
            A calm home for long-form writing. Read in good light.
          </p>
          {/* ponytail: mailto form, swap action for the real endpoint when there is one */}
          <form
            action="mailto:hello@lumina.dev"
            className="mt-6 flex flex-col gap-2"
          >
            <label htmlFor="digest" className="font-semibold">
              Get the weekly digest
            </label>
            <div className="flex gap-3">
              <input
                id="digest"
                name="email"
                type="email"
                required
                placeholder="your@email.com"
                className="w-56 rounded-md border border-gray-300 bg-white px-3 py-2"
              />
              <button
                type="submit"
                className="rounded-md bg-[#d9a05b] px-5 py-2 font-medium"
              >
                Subscribe
              </button>
            </div>
          </form>
        </div>

        {columns.map(({ title, links }) => (
          <div key={title} className="flex flex-col gap-3">
            <h3 className="font-semibold">{title}</h3>
            {links.map(({ to, label }) => (
              <NavLink key={to} to={to} className="text-gray-500">
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="flex flex-wrap justify-between gap-4 border-t border-gray-300 py-6 text-gray-500">
        <p>© {new Date().getFullYear()} Lumina. Made for readers.</p>
        <div className="flex gap-6">
          <NavLink to="/privacy">Privacy</NavLink>
          <NavLink to="/terms">Terms</NavLink>
          <NavLink to="/rss">RSS</NavLink>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
