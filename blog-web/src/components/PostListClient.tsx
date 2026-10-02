"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import type { Post, Tag } from "@/types";

interface PostListClientProps {
  initialPosts: Post[];
  tags: Tag[];
}

export default function PostListClient({ initialPosts, tags }: PostListClientProps) {
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredPosts = useMemo(() => {
    return initialPosts.filter((post) => {
      const matchTag =
        selectedTag === "all" ||
        post.tags?.some((t) => t.slug === selectedTag || t.name.toLowerCase() === selectedTag.toLowerCase());

      const matchSearch =
        !searchQuery.trim() ||
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase());

      return matchTag && matchSearch;
    });
  }, [initialPosts, selectedTag, searchQuery]);

  return (
    <div id="posts" className="space-y-8 scroll-mt-24">
      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-neutral-200/80 shadow-sm">
        {/* Tag Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedTag("all")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors ${
              selectedTag === "all"
                ? "bg-neutral-900 text-white"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            Tất cả ({initialPosts.length})
          </button>
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => setSelectedTag(tag.slug)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors ${
                selectedTag === tag.slug
                  ? "bg-blue-600 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              #{tag.name}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[220px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm bài viết..."
            className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm rounded-xl bg-neutral-50 border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-neutral-400"
          />
          <svg
            className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Post List */}
      {filteredPosts.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white rounded-2xl border border-neutral-200/80">
          <div className="w-12 h-12 mx-auto rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center text-xl mb-3">
            🔍
          </div>
          <h3 className="text-base font-bold text-neutral-800">Không tìm thấy bài viết nào</h3>
          <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
            {searchQuery || selectedTag !== "all"
              ? "Hãy thử tìm kiếm từ khóa khác hoặc xóa bộ lọc để xem toàn bộ bài viết."
              : "Hiện chưa có bài viết nào được xuất bản. Hãy quay lại sau nhé!"}
          </p>
          {(searchQuery || selectedTag !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSelectedTag("all");
                setSearchQuery("");
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 transition-colors"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPosts.map((post) => {
            const excerpt = post.content
              .replace(/[#*`_>\[\]]/g, "")
              .slice(0, 140)
              .trim();
            const wordCount = post.content.trim().split(/\s+/).length;
            const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

            return (
              <article
                key={post.id}
                className="group flex flex-col bg-white rounded-2xl border border-neutral-200/80 overflow-hidden hover:border-neutral-300 hover:shadow-md transition-all duration-200"
              >
                {/* Thumbnail */}
                <Link href={`/posts/${post.slug}`} className="block aspect-[16/9] w-full bg-neutral-100 overflow-hidden relative">
                  {post.thumbnail ? (
                    <img
                      src={post.thumbnail}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-neutral-400 font-mono text-xs">
                      [Bài viết kỹ thuật]
                    </div>
                  )}
                </Link>

                {/* Card Content */}
                <div className="flex-1 p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    {/* Tags */}
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag.id}
                            className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-blue-50 text-blue-700 border border-blue-100"
                          >
                            #{tag.name}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Title */}
                    <Link href={`/posts/${post.slug}`} className="block">
                      <h2 className="text-lg font-bold text-neutral-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {post.title}
                      </h2>
                    </Link>

                    {/* Excerpt */}
                    <p className="text-xs text-neutral-600 line-clamp-3 leading-relaxed">
                      {excerpt}...
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                    <div className="flex items-center gap-1.5">
                      <span>{post.author?.name || "Phan Trọng Huy"}</span>
                      <span>•</span>
                      <time dateTime={post.published_at || post.created_at}>
                        {post.published_at
                          ? new Date(post.published_at).toLocaleDateString("vi-VN")
                          : "Bản nháp"}
                      </time>
                    </div>
                    <span>{readingTimeMinutes} phút đọc</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
