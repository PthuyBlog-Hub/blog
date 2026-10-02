"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getAuthToken } from "@/lib/auth";

export default function Header() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check login status on route change or mount
  useEffect(() => {
    setIsLoggedIn(!!getAuthToken());
  }, [pathname]);

  // Reset scroll position to top whenever route changes
  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname]);

  const handleNavHome = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault();
      if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  };

  const handleNavAbout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/about") {
      e.preventDefault();
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  };

  const handleNavPosts = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault();
      const el = document.getElementById("posts");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        if (window.location.hash !== "#posts") {
          window.history.replaceState(null, "", "/#posts");
        }
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          href="/"
          prefetch={false}
          onClick={handleNavHome}
          className="flex items-center gap-2.5 group cursor-pointer"
          aria-label="Về đầu trang chủ"
        >
          <span className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center font-bold text-sm tracking-tight group-hover:bg-blue-600 transition-colors">
            H
          </span>
          <span className="font-bold text-lg tracking-tight group-hover:text-blue-600 transition-colors">
            Huy<span className="text-blue-600">.Dev</span>
          </span>
        </Link>

        {/* Navigation Items */}
        <nav className="flex items-center gap-1 sm:gap-2 text-sm font-medium">
          <Link
            href="/"
            prefetch={false}
            onClick={handleNavHome}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              pathname === "/"
                ? "text-neutral-900 bg-neutral-100 font-semibold"
                : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
            }`}
          >
            Trang chủ
          </Link>
          <Link
            href="/#posts"
            prefetch={false}
            onClick={handleNavPosts}
            className="px-3 py-1.5 rounded-lg text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            Bài viết
          </Link>
          <Link
            href="/about"
            prefetch={false}
            onClick={handleNavAbout}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              pathname === "/about"
                ? "text-neutral-900 bg-neutral-100 font-semibold"
                : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
            }`}
          >
            Giới thiệu
          </Link>

          <a
            href="https://github.com/PthuyBlog-Hub"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
            aria-label="GitHub Profile"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
          </a>

          {/* Login / Admin Action Button */}
          {isLoggedIn ? (
            <Link
              href="/admin/posts"
              prefetch={false}
              className="ml-1 sm:ml-2 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/80 font-semibold text-xs flex items-center gap-1.5 transition-colors"
            >
              <span>⚡</span>
              <span className="hidden sm:inline">Quản trị</span> CMS
            </Link>
          ) : (
            <Link
              href="/login"
              prefetch={false}
              className="ml-1 sm:ml-2 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-sm"
            >
              <span>🔐</span>
              <span>Đăng nhập</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
