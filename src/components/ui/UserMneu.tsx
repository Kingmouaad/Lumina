import { useState } from "react";
import { NavLink } from "react-router";
import { logout } from "../../data/auth";

export function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      {/* Profile button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="h-10 w-10 rounded-full bg-green-600"
      >
        DN
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-64 rounded-xl bg-white shadow-lg">
          {/* User information */}
          <div className="border-b p-4">
            <p className="font-semibold">user.name</p>
            <p className="text-sm text-gray-500">@del · Living Well</p>
          </div>

          {/* Navigation */}
          <nav className="p-2">
            <NavLink
              to="/profile"
              className="block rounded-lg px-3 py-2 hover:bg-gray-100"
            >
              Your profile
            </NavLink>

            <NavLink
              to="/dashboard"
              className="block rounded-lg px-3 py-2 hover:bg-gray-100"
            >
              Dashboard
            </NavLink>

            <NavLink
              to="/write"
              className="block rounded-lg px-3 py-2 hover:bg-gray-100"
            >
              Write a story
            </NavLink>

            <button
              onClick={() => logout()}
              className="w-full px-3 py-2 text-left text-red-500"
            >
              Sign out
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}
