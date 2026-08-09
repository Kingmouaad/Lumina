import { NavLink } from "react-router";
import type { User } from "@supabase/supabase-js";
import Input from "./Input";
import { UserMenu } from "./UserMneu";
import { PinIcon } from "lucide-react";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/dashboard", label: "Dashboard" },
];

const Header = ({ user }: { user: User | null }) => {
  return (
    <nav className="flex justify-between items-center gap-8 h-[80px]  px-[20%] border-b-3 border-b-[#f7f4f0]">
      <NavLink to="/" className="flex items-center gap-3">
        <span className="h-4 w-4 rounded-full bg-[#d9a05b]" />
        <span className="text-2xl font-bold tracking-wide">Lumina</span>
      </NavLink>
      <Input />
      <div className="flex items-center gap-6">
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({ color: isActive ? "black" : "grey" })}
          >
            {label}
          </NavLink>
        ))}
      </div>
      <div>
        {user ? (
          <>
            <PinIcon />

            <button className="ticker-wider bg-[#dfa360] rounded-3">
              Write
            </button>
            <UserMenu />
          </>
        ) : (
          <NavLink to="/login" className="text-gray-500">
            Login
          </NavLink>
        )}
      </div>
    </nav>
  );
};

export default Header;
