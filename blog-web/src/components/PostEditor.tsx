"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import { createPost, updatePost, getTags, uploadImage } from "@/lib/api";
import { getAuthToken } from "@/lib/auth";
import type { Post, Tag } from "@/types";

interface PostEditorProps {
  initialPost?: Post;
}

export default function PostEditor({ initialPost }: PostEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialPost?.title || "");
  const [content, setContent] = useState(initialPost?.content || "");
  const [thumbnail, setThumbnail] = useState(initialPost?.thumbnail || "");
  const [status, setStatus] = useState<"draft" | "published">(
    initialPost?.status || "published"
  );
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(
    initialPost?.tags?.map((t) => t.id) || []
  );

  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"split" | "write" | "preview">("split");

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    getTags().then(setAvailableTags).catch(() => {});
  }, []);

  const toggleTag = (tagId: number) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const token = getAuthToken();
    if (!token) {
      setError("Vui lòng đăng nhập lại để upload ảnh.");
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const data = await uploadImage(file, token, "posts");
      setThumbnail(data.url);
    } catch (err: any) {
      setError(err.message || "Tải ảnh lên thất bại.");
    } finally {
      setUploading(false);
    }
  };

  const insertMarkdown = (before: string, after = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end) || "văn bản";
    const replacement = `${before}${selectedText}${after}`;

    const newContent =
      content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + selectedText.length
      );
    }, 50);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Vui lòng nhập tiêu đề bài viết.");
      return;
    }
    if (!content.trim()) {
      setError("Vui lòng nhập nội dung bài viết.");
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (initialPost) {
        await updatePost(
          initialPost.id,
          {
            title: title.trim(),
            content: content.trim(),
            thumbnail: thumbnail.trim() || undefined,
            status,
            tag_ids: selectedTagIds,
          },
          token
        );
      } else {
        await createPost(
          {
            title: title.trim(),
            content: content.trim(),
            thumbnail: thumbnail.trim() || undefined,
            status,
            tag_ids: selectedTagIds,
          },
          token
        );
      }
      router.push("/admin/posts");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Không thể lưu bài viết.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/posts"
            className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            ← Quay lại danh sách
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mt-1">
            {initialPost ? "Chỉnh sửa bài viết" : "Tạo bài viết mới"}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/posts"
            className="px-4 py-2 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-50 text-xs sm:text-sm font-semibold transition-colors"
          >
            Huỷ
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm hover:shadow disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? "Đang lưu..."
              : status === "published"
              ? "Xuất bản bài viết 🚀"
              : "Lưu bản nháp 💾"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Post Metadata Card */}
      <div className="p-6 bg-white rounded-2xl border border-neutral-200/80 shadow-sm space-y-5">
        {/* Title */}
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600">
            Tiêu đề bài viết *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Tối ưu hoá truy vấn PostgreSQL trong Go Gin API..."
            className="w-full px-4 py-2.5 text-base font-bold rounded-xl bg-neutral-50 border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:font-normal placeholder:text-neutral-400"
          />
        </div>

        {/* Status & Thumbnail Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Status Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600">
              Trạng thái xuất bản
            </label>
            <div className="flex items-center gap-3">
              <label
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  status === "published"
                    ? "bg-emerald-50/60 border-emerald-300 text-emerald-900"
                    : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Xuất bản ngay
                </div>
                <input
                  type="radio"
                  name="status"
                  value="published"
                  checked={status === "published"}
                  onChange={() => setStatus("published")}
                  className="hidden"
                />
              </label>

              <label
                className={`flex-1 p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  status === "draft"
                    ? "bg-amber-50/60 border-amber-300 text-amber-900"
                    : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  Lưu bản nháp
                </div>
                <input
                  type="radio"
                  name="status"
                  value="draft"
                  checked={status === "draft"}
                  onChange={() => setStatus("draft")}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Thumbnail Upload */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600">
              Ảnh bìa bài viết (Cloudinary)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                placeholder="https://res.cloudinary.com/..."
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-neutral-50 border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-neutral-400"
              />
              <label className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors">
                {uploading ? "Đang tải..." : "Tải ảnh lên"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
            {thumbnail && (
              <div className="mt-2 relative w-32 h-20 rounded-xl overflow-hidden border border-neutral-200 group">
                <img src={thumbnail} alt="Thumbnail preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setThumbnail("")}
                  className="absolute inset-0 bg-neutral-900/60 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center font-medium"
                >
                  Xoá ảnh
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tag Selection */}
        <div className="space-y-1.5 pt-1">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600">
            Gắn thẻ Tag
          </label>
          <div className="flex flex-wrap gap-1.5">
            {availableTags.map((tag) => {
              const isSelected = selectedTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                  }`}
                >
                  #{tag.name}
                </button>
              );
            })}
            {availableTags.length === 0 && (
              <span className="text-xs text-neutral-400">
                Chưa có tag nào. Bạn có thể tạo tại trang Quản lý thẻ Tag.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Editor & Preview Section */}
      <div className="space-y-3">
        {/* Editor Controls & View Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-white rounded-2xl border border-neutral-200/80 shadow-sm text-xs">
          {/* Quick Markdown Toolbar */}
          <div className="flex flex-wrap items-center gap-1 text-neutral-600 font-semibold">
            <button
              type="button"
              onClick={() => insertMarkdown("# ")}
              className="px-2 py-1 rounded hover:bg-neutral-100"
              title="Heading 1"
            >
              H1
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown("## ")}
              className="px-2 py-1 rounded hover:bg-neutral-100"
              title="Heading 2"
            >
              H2
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown("**", "**")}
              className="px-2 py-1 rounded hover:bg-neutral-100 font-bold"
              title="In đậm"
            >
              B
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown("*", "*")}
              className="px-2 py-1 rounded hover:bg-neutral-100 italic"
              title="In nghiêng"
            >
              I
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown("> ")}
              className="px-2 py-1 rounded hover:bg-neutral-100"
              title="Trích dẫn (Quote)"
            >
              “ ”
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown("```go\n", "\n```")}
              className="px-2 py-1 rounded hover:bg-neutral-100 font-mono"
              title="Khối Code"
            >
              &lt;/&gt;
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown("[", "](https://)")}
              className="px-2 py-1 rounded hover:bg-neutral-100 underline"
              title="Chèn liên kết"
            >
              Link
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown("![Mô tả ảnh](", ")")}
              className="px-2 py-1 rounded hover:bg-neutral-100"
              title="Chèn ảnh Markdown"
            >
              Ảnh
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown("- ")}
              className="px-2 py-1 rounded hover:bg-neutral-100"
              title="Danh sách gạch đầu dòng"
            >
              • List
            </button>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-xl font-semibold">
            <button
              type="button"
              onClick={() => setViewMode("write")}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                viewMode === "write"
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              Viết
            </button>
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                viewMode === "split"
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              Cả hai (Split)
            </button>
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                viewMode === "preview"
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              Xem trước
            </button>
          </div>
        </div>

        {/* Textarea & Live Preview Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {/* Write Textarea */}
          <div
            className={`${
              viewMode === "preview" ? "hidden" : viewMode === "write" ? "col-span-2" : ""
            }`}
          >
            <textarea
              ref={textareaRef}
              rows={24}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nội dung bài viết sử dụng cú pháp Markdown..."
              className="w-full p-4 text-sm font-mono rounded-2xl bg-white border border-neutral-200/80 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm leading-relaxed resize-y placeholder:font-sans placeholder:text-neutral-400"
            />
          </div>

          {/* Live Preview Panel */}
          <div
            className={`${
              viewMode === "write" ? "hidden" : viewMode === "preview" ? "col-span-2" : ""
            }`}
          >
            <div className="p-6 bg-white rounded-2xl border border-neutral-200/80 shadow-sm min-h-[500px] overflow-y-auto">
              <div className="border-b border-neutral-100 pb-3 mb-4 text-xs font-bold uppercase tracking-wider text-neutral-400">
                Giao diện xem trước thời gian thực
              </div>
              {content.trim() ? (
                <MarkdownRenderer content={content} />
              ) : (
                <p className="text-neutral-400 text-xs italic">
                  Chưa có nội dung để xem trước...
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
