"use client";

import React, { useState, useEffect } from "react";
import { getTags, createTag, deleteTag } from "@/lib/api";
import { getAuthToken } from "@/lib/auth";
import type { Tag } from "@/types";

export default function AdminTagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTagName, setNewTagName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchTags = async () => {
    setLoading(true);
    try {
      const data = await getTags();
      setTags(data || []);
    } catch {
      setError("Không thể tải danh sách thẻ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;

    const token = getAuthToken();
    if (!token) return;

    setSubmitting(true);
    setError(null);
    try {
      const created = await createTag(newTagName.trim(), token);
      setTags((prev) => [...prev, created]);
      setNewTagName("");
    } catch (err: any) {
      setError(err.message || "Không thể tạo thẻ mới.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTag = async (tag: Tag) => {
    if (!window.confirm(`Bạn có chắc muốn xoá thẻ: "#${tag.name}"?`)) return;

    const token = getAuthToken();
    if (!token) return;

    setDeletingId(tag.id);
    try {
      await deleteTag(tag.id, token);
      setTags((prev) => prev.filter((t) => t.id !== tag.id));
    } catch (err: any) {
      setError(err.message || "Không thể xoá thẻ.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          Quản lý Thẻ Tag
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Tạo và quản lý các danh mục phân loại bài viết
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Create Tag Form */}
      <div className="p-6 bg-white rounded-2xl border border-neutral-300/90 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-neutral-900">Tạo thẻ mới</h2>
        <form onSubmit={handleCreateTag} className="flex items-center gap-3">
          <input
            type="text"
            required
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="Tên thẻ (ví dụ: .NET, Golang, PostgreSQL, Docker...)"
            className="flex-1 h-[42px] px-3.5 text-sm rounded-xl bg-neutral-50 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-neutral-400"
          />
          <button
            type="submit"
            disabled={submitting || !newTagName.trim()}
            className="h-[42px] px-5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold transition-all disabled:opacity-50 cursor-pointer shrink-0"
          >
            {submitting ? "Đang tạo..." : "+ Thêm thẻ"}
          </button>
        </form>
      </div>

      {/* Tags Table */}
      <div className="bg-white rounded-2xl border border-neutral-300/90 shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-neutral-400 text-sm">
            Đang tải danh sách thẻ...
          </div>
        ) : tags.length === 0 ? (
          <div className="text-center py-12 text-neutral-400 text-sm">
            Chưa có thẻ nào được tạo.
          </div>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-neutral-50/80 border-b border-neutral-300/80 text-neutral-500 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Tên thẻ</th>
                <th className="py-3 px-4">Slug URL</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {tags.map((tag) => (
                <tr key={tag.id} className="hover:bg-neutral-50/50">
                  <td className="py-3.5 px-4 font-bold text-neutral-900">
                    <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                      #{tag.name}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-neutral-500 text-xs">
                    {tag.slug}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteTag(tag)}
                      disabled={deletingId === tag.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-rose-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all disabled:opacity-50 cursor-pointer"
                      title="Xóa thẻ"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                      <span>{deletingId === tag.id ? "Đang xóa..." : "Xóa"}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
