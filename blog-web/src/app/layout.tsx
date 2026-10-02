import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Phan Trọng Huy | Backend Developer Blog",
  description: "Blog cá nhân chia sẻ về Golang, PostgreSQL, Docker, Kiến trúc phần mềm và Web Development.",
  authors: [{ name: "Phan Trọng Huy", url: "https://github.com/PthuyBlog-Hub" }],
  keywords: ["Golang", "Next.js", "Docker", "PostgreSQL", "Backend Developer", "Phan Trọng Huy"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900 antialiased selection:bg-blue-100 selection:text-blue-900">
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
            <div className="flex items-center gap-4">
              <Link href="/" className="hover:text-neutral-900 transition-colors">Trang chủ</Link>
              <Link href="/about" className="hover:text-neutral-900 transition-colors">Về tôi</Link>
              <a
                href="http://localhost:8080/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-neutral-900 transition-colors"
              >
                API Docs (Scalar)
              </a>
              <a
                href="https://github.com/PthuyBlog-Hub/blog"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-neutral-900 transition-colors"
              >
                GitHub Repo
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
