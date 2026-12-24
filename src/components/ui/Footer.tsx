import { NavLink } from "react-router";

const columns = [
  {
    title: "Explore",
    links: [
      { to: "/", label: "Home" },
      { to: "/category?c=ideas", label: "Ideas" },
      { to: "/category?c=food", label: "Food" },
      { to: "/category?c=travel", label: "Travel" },
      { to: "/category?c=living", label: "Living" },
    ],
  },
  {
    title: "Lumina",
    links: [
      { to: "/about", label: "About" },
      { to: "/write", label: "Writers" },
      { to: "/about", label: "Careers" },
      { to: "/about", label: "Press" },
    ],
  },
  {
    title: "Support",
    links: [
      { to: "/help", label: "Help center" },
      { to: "/guidelines", label: "Guidelines" },
      { to: "/contact", label: "Contact" },
      { to: "/privacy", label: "Privacy" },
    ],
  },
];

const Footer = () => {
  return (
    <footer className="bg-[#f5f1ea] pt-14 text-[15px] px-5 lg:px-[20%] border-t border-[#e8e2d8]">
      <nav className="flex flex-wrap justify-between gap-12 pb-10">
        <div className="max-w-xs">
          <div className="flex items-center gap-3">
            <span className="h-4 w-4 rounded-full bg-[#d9a05b]" />
            <span className="text-xl font-bold tracking-wide font-serif text-[#1e1711]">
              Lumina
            </span>
          </div>
          <p className="mt-5 text-gray-500 text-sm leading-relaxed">
            A calm home for long-form writing and authentic reflections. Read in good light.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert("Thank you for subscribing to the Lumina weekly digest!");
            }}
            className="mt-6 flex flex-col gap-2"
          >
            <label htmlFor="digest" className="font-semibold text-xs text-gray-700 uppercase tracking-wider">
              Get the weekly digest
            </label>
            <div className="flex gap-2">
              <input
                id="digest"
                name="email"
                type="email"
                required
                placeholder="your@email.com"
                className="w-52 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#d9a05b]/30 focus:border-[#d9a05b] transition-all"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#d9a05b] hover:bg-[#c9914d] text-[#2b1b0d] px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs"
              >
                Join
              </button>
            </div>
          </form>
        </div>

        {columns.map(({ title, links }) => (
          <div key={title} className="flex flex-col gap-3">
            <h3 className="font-serif font-bold text-gray-900 text-sm">{title}</h3>
            {links.map(({ to, label }) => (
              <NavLink
                key={to + label}
                to={to}
                className="text-gray-500 text-sm hover:text-[#1e1711] transition-colors"
              >
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="flex flex-wrap justify-between items-center gap-4 border-t border-gray-300 py-6 text-gray-500 text-xs">
        <p>© {new Date().getFullYear()} Lumina. Made for thoughtful readers & writers.</p>
        <div className="flex gap-6">
          <NavLink to="/privacy" className="hover:text-gray-800 transition-colors">
            Privacy Policy
          </NavLink>
          <NavLink to="/terms" className="hover:text-gray-800 transition-colors">
            Terms of Service
          </NavLink>
          <NavLink to="/guidelines" className="hover:text-gray-800 transition-colors">
            Community Guidelines
          </NavLink>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
