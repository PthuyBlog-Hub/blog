import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="w-16 h-16 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center text-3xl mb-4 border border-neutral-200">
        404
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
        Không tìm thấy trang yêu cầu
      </h1>
      <p className="text-sm text-neutral-500 mt-2 max-w-md leading-relaxed">
        Đường dẫn bạn vừa truy cập không tồn tại hoặc bài viết đã được di chuyển sang địa chỉ mới.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs sm:text-sm transition-all shadow-sm"
        >
          ← Về trang chủ
        </Link>
        <Link
          href="/about"
          className="px-5 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-100 font-semibold text-xs sm:text-sm transition-colors"
        >
          Về tác giả
        </Link>
      </div>
    </div>
  );
}
