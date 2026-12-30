export const runtime = "edge";
import { getPosts, getTags } from "@/lib/api";
import Link from "next/link";
import type { Post, Tag } from "@/types";
import PostListClient from "@/components/PostListClient";

export default async function HomePage() {
  // ponytail: static fallback UI until API is live and populated; upgrade to React Query / SWR if client filtering is needed
  let posts: Post[] = [];
  let tags: Tag[] = [];

  try {
    const [postsData, tagsData] = await Promise.all([
      getPosts(1, 20),
      getTags(),
    ]);
    posts = postsData.posts || [];
    tags = tagsData || [];
  } catch {
    // API not reachable during build or initial boot
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-indigo-950 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium backdrop-blur-sm border border-white/15">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Backend Developer
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Xây dựng hệ thống <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
              ổn định & hiệu năng cao.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
            Chào mừng bạn đến với blog kỹ thuật của <strong>Phan Trọng Huy</strong>. Nơi chia sẻ kinh nghiệm thực chiến về <strong>C# / .NET</strong>, <strong>Golang</strong>, <strong>PostgreSQL</strong> và kiến trúc hệ thống doanh nghiệp.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#posts"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm"
            >
              Khám phá bài viết ↓
            </a>
            <Link
              href="/about"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-medium transition-all backdrop-blur-sm border border-white/15"
            >
              Về tôi →
            </Link>
          </div>
        </div>

        {/* Ambient decorative glow */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
      </section>

      {/* Topics Highlights */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "C# & .NET (ASP.NET Core)", desc: "Enterprise APIs & Architecture" },
          { label: "PostgreSQL & SQL Server", desc: "Data modeling & migration" },
          { label: "Golang & Gin", desc: "High-concurrency REST APIs" },
          { label: "Docker & Next.js", desc: "Containerized fullstack workflow" },
        ].map((item, idx) => (
          <div
            key={idx}
            className="p-4 bg-white rounded-2xl border border-neutral-200/80 shadow-sm space-y-1"
          >
            <div className="text-xs font-bold text-neutral-900">{item.label}</div>
            <div className="text-[11px] text-neutral-500">{item.desc}</div>
          </div>
        ))}
      </section>

      {/* Main Post Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
            Tất cả bài viết
          </h2>
          <span className="text-xs text-neutral-500">
            {posts.length} bài viết đã đăng
          </span>
        </div>

        <PostListClient initialPosts={posts} tags={tags} />
      </section>
    </div>
  );
}
