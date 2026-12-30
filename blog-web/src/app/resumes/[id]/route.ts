export const runtime = "edge";

import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const token = request.cookies.get("admin_token")?.value;
  if (!token) {
    return new NextResponse("Bạn cần đăng nhập quản trị để xem bản CV này.", {
      status: 401,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const { id } = await context.params;
  if (!/^\d+$/.test(id)) {
    return new NextResponse("ID CV không hợp lệ.", {
      status: 400,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const isDownload = request.nextUrl.searchParams.get("download") === "1";
  const upstreamUrl = `${API_URL}/resumes/${id}/file${isDownload ? "" : "?inline=1"}`;

  try {
    const upstream = await fetch(upstreamUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${decodeURIComponent(token)}`,
      },
    });

    if (upstream.status === 401) {
      return new NextResponse("Phiên đăng nhập đã hết hạn.", {
        status: 401,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    if (upstream.status === 404) {
      return new NextResponse("CV không tồn tại.", {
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
