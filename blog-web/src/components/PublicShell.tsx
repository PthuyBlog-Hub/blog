"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";

export default function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminOrLogin = pathname.startsWith("/admin") || pathname.startsWith("/login");

  if (isAdminOrLogin) {
    return <div className="min-h-screen flex flex-col">{children}</div>;
  }

  return (
    <>
      <Header />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
        {children}
      </main>

      <footer className="border-t border-neutral-200 bg-white mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div>
            <p className="font-medium text-neutral-700">© 2026 Phan Trọng Huy. All rights reserved.</p>
            <p className="mt-0.5">Xây dựng với Go (Gin) API & Next.js 16 (App Router).</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="hover:text-neutral-900 transition-colors">Trang chủ</Link>
            <Link href="/about" className="hover:text-neutral-900 transition-colors">Về tôi</Link>
            <a
              href="https://github.com/PTHuy03"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-neutral-900 transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/tronghuy0307/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-neutral-900 transition-colors"
            >
              LinkedIn
            </a>
            <Link href="/login" prefetch={false} className="text-neutral-400 hover:text-neutral-700 transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
