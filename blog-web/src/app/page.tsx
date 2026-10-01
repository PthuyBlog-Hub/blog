import { getPosts } from "@/lib/api";
import Link from "next/link";
import type { Post } from "@/types";

export default async function HomePage() {
  // ponytail: static fallback UI until API is live and populated; upgrade to React Query / SWR if client filtering is needed
  let posts: Post[] = [];
  try {
    const data = await getPosts(1, 10);
    posts = data.posts || [];
  } catch {
    // API not reachable during build or initial boot
  }

  return (
    <section>
      <h1 className="text-3xl font-bold mb-6">Bài viết mới nhất</h1>
      {posts.length === 0 ? (
        <p className="text-neutral-500">Chưa có bài viết nào.</p>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <article key={post.id} className="p-5 bg-white rounded-lg border">
              <Link href={`/posts/${post.slug}`}>
                <h2 className="text-xl font-semibold hover:underline">{post.title}</h2>
              </Link>
              <p className="text-sm text-neutral-500 mt-1">
                {post.published_at ? new Date(post.published_at).toLocaleDateString("vi-VN") : "Bản nháp"}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
