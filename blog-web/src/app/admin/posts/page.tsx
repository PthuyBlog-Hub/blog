"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { getPosts, deletePost } from "@/lib/api";
import { getAuthToken } from "@/lib/auth";
import type { Post } from "@/types";

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const res = await getPosts(1, 50, search, statusFilter, token || undefined);
      setPosts(res.posts || []);
    } catch (err: any) {
      setError(err.message || "Không thể tải danh sách bài viết");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleDelete = async (post: Post) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xoá bài viết: "${post.title}"?`)) {
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    setDeletingId(post.id);
    try {
      await deletePost(post.id, token);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (err: any) {
      alert(err.message || "Không thể xoá bài viết");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            Quản lý Bài viết
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Danh sách toàn bộ bài viết trên blog (Bản nháp & Đã xuất bản)
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm transition-all shadow-sm shrink-0"
        >
          <span>✍️</span>
          <span>Viết bài mới</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-neutral-300/90 shadow-sm">
        {/* Status Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {[
            { label: "Tất cả", value: "" },
            { label: "Đã xuất bản", value: "published" },
            { label: "Bản nháp", value: "draft" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors ${
                statusFilter === tab.value
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tiêu đề..."
            className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm rounded-xl bg-neutral-50 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-neutral-400"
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

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Posts Table */}
      <div className="bg-white rounded-2xl border border-neutral-300/90 shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-16 text-neutral-400 text-sm">
            Đang tải dữ liệu bài viết...
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 px-4 space-y-2">
            <div className="text-3xl">📭</div>
            <h3 className="font-bold text-neutral-800 text-sm">
              Không có bài viết nào
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              Chưa có bài viết phù hợp với bộ lọc hiện tại hoặc cơ sở dữ liệu đang trống.
            </p>
            <Link
              href="/admin/posts/new"
              className="inline-block mt-3 px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
            >
              Tạo bài viết đầu tiên →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-neutral-50/80 border-b border-neutral-300/80 text-neutral-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Bài viết</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Thẻ Tag</th>
                  <th className="py-3.5 px-4 hidden sm:table-cell">Ngày tạo</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    className="hover:bg-neutral-50/60 transition-colors group"
                  >
                    {/* Title & Thumbnail */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-neutral-100 overflow-hidden shrink-0 border border-neutral-200">
                          {post.thumbnail ? (
                            <img
                              src={post.thumbnail}
                              alt={post.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs">
                              📝
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/posts/${post.id}/edit`}
                            className="font-bold text-neutral-900 group-hover:text-blue-600 transition-colors line-clamp-1 block text-sm"
                          >
                            {post.title}
                          </Link>
                          <span className="text-[11px] text-neutral-400 font-mono line-clamp-1">
                            /{post.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {post.status === "published" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          Đã xuất bản
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                          Bản nháp
                        </span>
                      )}
                    </td>

                    {/* Tags */}
                    <td className="py-3.5 px-4 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {post.tags && post.tags.length > 0 ? (
                          post.tags.map((t) => (
                            <span
                              key={t.id}
                              className="px-2 py-0.5 text-[10px] font-semibold rounded bg-neutral-100 text-neutral-600 border border-neutral-200"
                            >
                              #{t.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-neutral-400 text-xs">—</span>
                        )}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 whitespace-nowrap hidden sm:table-cell text-xs text-neutral-500">
                      {new Date(post.created_at).toLocaleDateString("vi-VN")}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        {post.status === "published" && (
                          <Link
                            href={`/posts/${post.slug}`}
                            target="_blank"
                            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
                            title="Xem trên trang công khai"
                          >
                            👁️
                          </Link>
                        )}
                        <Link
                          href={`/admin/posts/${post.id}/edit`}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-800 transition-colors"
                        >
                          Sửa
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(post)}
                          disabled={deletingId === post.id}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {deletingId === post.id ? "Đang xoá..." : "Xoá"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
