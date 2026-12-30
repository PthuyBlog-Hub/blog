export const runtime = "edge";

import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

export async function GET(request: NextRequest) {
  const isDownload = request.nextUrl.searchParams.get("download") === "1";
  const upstreamUrl = `${API_URL}/resume/active/file${isDownload ? "" : "?inline=1"}`;

  try {
    const upstream = await fetch(upstreamUrl, {
      cache: "no-store",
    });

    if (upstream.status === 404) {
      return new NextResponse("CV hiện chưa được công khai.", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    if (!upstream.ok) {
      return new NextResponse("Không thể tải tệp CV vào lúc này.", {
        status: 502,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    const headers = new Headers();
    headers.set("Content-Type", upstream.headers.get("Content-Type") || "application/pdf");
    const disposition = upstream.headers.get("Content-Disposition");
    if (disposition) {
      headers.set("Content-Disposition", disposition);
    }
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Cache-Control", "no-store");

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return new NextResponse("Không thể kết nối tới máy chủ CV.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
