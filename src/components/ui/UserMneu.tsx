import { useState, useRef, useEffect } from "react";
import { NavLink } from "react-router";
import type { User } from "@supabase/supabase-js";
import { logout } from "../../data/auth";

export function UserMenu({ user }: { user?: User | null }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const name = user?.user_metadata?.name || user?.email?.split("@")[0] || "User";
  const initials = user?.user_metadata?.name
    ? user.user_metadata.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "DN";

  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      {/* Profile button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="h-9 w-9 rounded-full bg-[#438a5e] hover:bg-[#3b7b53] text-white font-bold text-xs flex items-center justify-center shadow-xs transition-all cursor-pointer"
        aria-label="User Menu"
      >
        {initials}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-11 w-56 rounded-2xl bg-white shadow-[0_10px_35px_-5px_rgba(0,0,0,0.12)] border border-gray-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
          {/* User information */}
          <div className="border-b border-gray-100 px-3 py-2.5 mb-1">
            <p className="font-semibold text-sm text-gray-900 truncate">{name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email || "@writer"}</p>
          </div>

          {/* Navigation */}
          <nav className="space-y-0.5">
            <NavLink
              to="/profile"
              onClick={() => setIsOpen(false)}
              className="block rounded-xl px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Your profile
            </NavLink>

            <NavLink
              to="/dashboard"
              onClick={() => setIsOpen(false)}
              className="block rounded-xl px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Dashboard
            </NavLink>

            <NavLink
              to="/write"
              onClick={() => setIsOpen(false)}
              className="block rounded-xl px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Write a story
            </NavLink>

            <div className="border-t border-gray-100 my-1"></div>

            <button
              onClick={handleLogout}
              className="w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              Sign out
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}
