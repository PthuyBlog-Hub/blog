import { getPostBySlug } from "@/lib/api";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let post;
  try {
    post = await getPostBySlug(slug);
  } catch {
    notFound();
  }

  return (
    <article className="max-w-2xl mx-auto">
      <Link href="/" className="text-sm text-neutral-500 hover:underline">← Quay lại</Link>
      <h1 className="text-3xl font-bold mt-4">{post.title}</h1>
      <p className="text-sm text-neutral-500 mt-1">
        {post.author?.name} · {post.published_at ? new Date(post.published_at).toLocaleDateString("vi-VN") : ""}
      </p>
      <div className="mt-6 whitespace-pre-wrap leading-relaxed text-neutral-800">{post.content}</div>
    </article>
  );
}
