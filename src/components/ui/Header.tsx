import { NavLink } from "react-router";
import type { User } from "@supabase/supabase-js";
import Input from "./Input";
import { UserMenu } from "./UserMneu";
import { Pen } from "lucide-react";

const links = [
  { to: "/", label: "Home" },
  { to: "/Category", label: "Category" },
  { to: "/dashboard", label: "Dashboard" },
];

const Header = ({ user }: { user: User | null }) => {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#fdfbf9]/85 backdrop-blur-md border-b border-[#ece7e1]/80 transition-all">
      <nav className="flex flex-wrap md:flex-nowrap justify-between items-center gap-x-4 gap-y-1.5 md:gap-8 py-3 md:py-0 md:h-[76px] px-5 lg:px-[20%]">
        <NavLink to="/" className="flex items-center gap-3 group">
          <span className="h-4 w-4 rounded-full bg-[#d9a05b] group-hover:scale-110 transition-transform" />
          <span className="text-2xl font-bold tracking-wide font-serif text-[#1e1711]">
            Lumina
          </span>
        </NavLink>
        {/* Below md: search and links go on a second row */}
        <div className="order-2 basis-full md:hidden" />
        <Input />
        <div className="flex items-center gap-4 md:gap-6 order-4 md:order-none">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                color: isActive ? "#1e1711" : "#716d69",
                fontWeight: isActive ? "600" : "500",
              })}
              className="text-sm hover:text-[#1e1711] transition-colors"
            >
              {label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-3 order-1 md:order-none">
          {user ? (
            <>
              <NavLink
                to="/write"
                className="flex items-center gap-2 bg-[#d9a05b] hover:bg-[#c9914d] active:scale-[0.98] text-[#2b1b0d] font-semibold text-sm px-4 py-2 rounded-2xl shadow-xs transition-all cursor-pointer"
              >
                <Pen size={14} className="stroke-[2.5]" />
                <span>Write</span>
              </NavLink>
              <UserMenu user={user} />
            </>
          ) : (
            <NavLink
              to="/auth/Login"
              className="text-gray-600 font-medium text-sm hover:text-black transition-colors px-3 py-1.5 rounded-xl hover:bg-gray-100/60"
            >
              Login
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
