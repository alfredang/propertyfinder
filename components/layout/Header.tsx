"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import {
  Home,
  Search,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Buy", href: "/buy", description: "Properties for sale" },
  { name: "Rent", href: "/rent", description: "Properties for rent" },
  { name: "New Launches", href: "/new-launches", description: "New property launches" },
];

export function Header() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isLoading = status === "loading";
  const isAuthenticated = status === "authenticated";

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-secondary-200">
      <nav className="container-custom">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <Home className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-secondary-900 hidden sm:block">
                PropertyFinder
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {/* Search button */}
            <Link
              href="/search"
              className="hidden sm:flex items-center gap-2 text-sm text-secondary-600 hover:text-primary-600 transition-colors"
            >
              <Search className="w-5 h-5" />
              <span>Search</span>
            </Link>

            {isLoading ? (
              <div className="w-10 h-10 rounded-full bg-secondary-200 animate-pulse" />
            ) : isAuthenticated ? (
              <>
                {/* Favorites */}
                <Link
                  href="/favorites"
                  className="hidden sm:flex items-center gap-2 text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                >
                  <Heart className="w-5 h-5" />
                </Link>

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                  >
                    <Avatar className="h-9 w-9">
                      {session.user.image ? (
                        <AvatarImage src={session.user.image} alt={session.user.firstName} />
                      ) : null}
                      <AvatarFallback>
                        {getInitials(session.user.firstName, session.user.lastName)}
                      </AvatarFallback>
                    </Avatar>
                    <ChevronDown className="w-4 h-4 text-secondary-500 hidden sm:block" />
                  </button>

                  {/* Dropdown Menu */}
                  {userMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-56 rounded-lg bg-white shadow-dropdown border border-secondary-200 py-1 z-20">
                        <div className="px-4 py-3 border-b border-secondary-100">
                          <p className="text-sm font-medium text-secondary-900">
                            {session.user.firstName} {session.user.lastName}
                          </p>
                          <p className="text-sm text-secondary-500 truncate">
                            {session.user.email}
                          </p>
                        </div>

                        <div className="py-1">
                          <Link
                            href="/favorites"
                            className="flex items-center gap-3 px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <Heart className="w-4 h-4" />
                            My Favorites
                          </Link>
                          <Link
                            href="/profile"
                            className="flex items-center gap-3 px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <User className="w-4 h-4" />
                            Profile
                          </Link>
                          <Link
                            href="/profile/settings"
                            className="flex items-center gap-3 px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <Settings className="w-4 h-4" />
                            Settings
                          </Link>
                          {session.user.role === "ADMIN" && (
                            <Link
                              href="/admin"
                              className="flex items-center gap-3 px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50"
                              onClick={() => setUserMenuOpen(false)}
                            >
                              <LayoutDashboard className="w-4 h-4" />
                              Admin Dashboard
                            </Link>
                          )}
                        </div>

                        <div className="border-t border-secondary-100 py-1">
                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              signOut({ callbackUrl: "/" });
                            }}
                            className="flex items-center gap-3 px-4 py-2 text-sm text-error-600 hover:bg-error-50 w-full"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Sign up</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              type="button"
              className="md:hidden rounded-lg p-2 text-secondary-600 hover:bg-secondary-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={cn(
            "md:hidden border-t border-secondary-200",
            mobileMenuOpen ? "block" : "hidden"
          )}
        >
          <div className="space-y-1 py-3">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="block px-3 py-2 text-base font-medium text-secondary-600 hover:bg-secondary-50 hover:text-primary-600 rounded-lg"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <Link
              href="/search"
              className="flex items-center gap-2 px-3 py-2 text-base font-medium text-secondary-600 hover:bg-secondary-50 hover:text-primary-600 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Search className="w-5 h-5" />
              Search
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
