export const runtime = "edge";
import { NextResponse } from "next/server";
import { getPosts } from "@/lib/api";
import type { Post } from "@/types";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://blog-web-esy.pages.dev";

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  let posts: Post[] = [];
  try {
    const data = await getPosts(1, 20);
    posts = data.posts || [];
  } catch {
    posts = [];
  }

  const itemsXml = posts
    .map((post) => {
      const pubDate = new Date(post.published_at || post.created_at).toUTCString();
      const description = escapeXml(post.content.slice(0, 200).replace(/[#*`_>\[\]]/g, ""));
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${SITE_URL}/posts/${post.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/posts/${post.slug}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${description}...</description>
    </item>`;
    })
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Phan Trọng Huy | Backend Developer Blog</title>
    <link>${SITE_URL}</link>
    <description>Blog cá nhân chia sẻ về Golang, .NET, PostgreSQL, Docker và Kiến trúc hệ thống.</description>
    <language>vi</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
