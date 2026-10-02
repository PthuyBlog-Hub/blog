"use client";

import React, { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-3xl mb-4 border border-rose-200">
        ⚠️
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
        Đã xảy ra lỗi hệ thống
      </h1>
      <p className="text-sm text-neutral-500 mt-2 max-w-md leading-relaxed">
        {error.message || "Không thể tải dữ liệu vào lúc này. Vui lòng kiểm tra lại kết nối và thử lại."}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
        <button
          type="button"
          onClick={() => reset()}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
        >
          🔄 Thử lại
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-100 font-semibold text-xs sm:text-sm transition-colors"
        >
          ← Về trang chủ
        </Link>
      </div>
    </div>
  );
}
