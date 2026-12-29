export const runtime = "edge";
import { getPostBySlug } from "@/lib/api";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import MarkdownRenderer from "@/components/MarkdownRenderer";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await getPostBySlug(slug);
    const excerpt = post.content.replace(/[#*`_>\[\]]/g, "").slice(0, 160).trim();
    return {
      title: `${post.title} | Phan Trọng Huy`,
      description: excerpt || "Bài viết chia sẻ kỹ thuật trên blog cá nhân của Phan Trọng Huy",
      openGraph: {
        title: post.title,
        description: excerpt,
        ...(post.thumbnail && { images: [{ url: post.thumbnail }] }),
      },
    };
  } catch {
    return {
      title: "Bài viết không tìm thấy | Phan Trọng Huy",
    };
  }
}

export default async function PostDetailPage({ params }: PageProps) {
  const { slug } = await params;
  let post;
  try {
    post = await getPostBySlug(slug);
  } catch {
    notFound();
  }

  // Calculate estimated reading time (~200 words per minute)
  const wordCount = post.content.trim().split(/\s+/).length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <article className="max-w-3xl mx-auto space-y-8">
      {/* Top Navigation */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <span>←</span> Tất cả bài viết
        </Link>
      </div>

      {/* Post Header */}
      <header className="space-y-4">
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <span
                key={tag.id}
                className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-100"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 leading-tight">
          {post.title}
        </h1>

        <div className="flex items-center gap-3 pt-1 text-sm text-neutral-600 border-b border-neutral-200/80 pb-6">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-neutral-200 shrink-0 bg-neutral-100">
            <img
              src="/avatar.jpg"
              alt={post.author?.name || "Phan Trọng Huy"}
              className="w-full h-full object-cover object-[center_20%]"
            />
          </div>
          <div>
            <div className="font-semibold text-neutral-900">
              {post.author?.name || "Phan Trọng Huy"}
            </div>
            <div className="text-xs text-neutral-500 flex items-center gap-2">
              <time dateTime={post.published_at || post.created_at}>
                {post.published_at
                  ? new Date(post.published_at).toLocaleDateString("vi-VN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "Bản nháp"}
              </time>
              <span>•</span>
              <span>{readingTimeMinutes} phút đọc</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Thumbnail */}
      {post.thumbnail && (
        <div className="rounded-2xl overflow-hidden border border-neutral-200 shadow-sm bg-neutral-100 max-h-[440px]">
          <img
            src={post.thumbnail}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Post Content */}
      <div className="bg-white p-6 sm:p-10 rounded-2xl border border-neutral-200/80 shadow-sm">
        <MarkdownRenderer content={post.content} />
      </div>

      {/* Author Bio Footer */}
      <footer className="pt-6 border-t border-neutral-200">
        <div className="p-6 bg-white rounded-2xl border border-neutral-200/80 flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden border border-neutral-200 shadow-sm shrink-0 bg-neutral-100">
            <img
              src="/avatar.jpg"
              alt={post.author?.name || "Phan Trọng Huy"}
              className="w-full h-full object-cover object-[center_20%]"
            />
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="font-bold text-neutral-900">
              {post.author?.name || "Phan Trọng Huy"}
            </h3>
            <p className="text-xs text-neutral-500">
              Backend Developer • Chuyên môn về C# / .NET, Golang, PostgreSQL và Kiến trúc hệ thống doanh nghiệp.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Xem thêm thông tin tác giả →
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </article>
  );
}
