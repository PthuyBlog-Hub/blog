"use client";

export const runtime = "edge";


import React, { useEffect, useState, use } from "react";
import PostEditor from "@/components/PostEditor";
import { getPostBySlug } from "@/lib/api";
import { getAuthToken } from "@/lib/auth";
import type { Post } from "@/types";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default function EditPostPage({ params }: EditPostPageProps) {
  const { id } = use(params);
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getAuthToken();
    getPostBySlug(id, token || undefined)
      .then((data) => setPost(data))
      .catch((err) => setError(err.message || "Không tìm thấy bài viết"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="py-20 text-center text-neutral-400 text-sm">
        Đang tải thông tin bài viết...
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="p-6 bg-white rounded-2xl border border-rose-200 text-rose-700 text-sm text-center">
        {error || "Bài viết không tồn tại."}
      </div>
    );
  }

  return <PostEditor initialPost={post} />;
}
