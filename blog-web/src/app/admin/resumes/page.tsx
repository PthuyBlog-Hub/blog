"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  getResumes,
  uploadResume,
  updateResume,
  toggleResumePublic,
  deleteResume,
} from "@/lib/api";
import { getAuthToken } from "@/lib/auth";
import type { Resume } from "@/types";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminCvPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [publishOnUpload, setPublishOnUpload] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingResume, setEditingResume] = useState<Resume | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingFileBase, setEditingFileBase] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchList = async () => {
    const token = getAuthToken();
    if (!token) {
      setError("Vui lòng đăng nhập lại.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getResumes(token);
      setResumes(data || []);
    } catch (err: any) {
      setError(err.message || "Không thể tải danh sách CV.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(null), 4000);
    return () => clearTimeout(timer);
  }, [successMsg]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(timer);
  }, [error]);

  const publicResume = resumes.find((r) => r.is_public) || null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setError(null);
    setSuccessMsg(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Chỉ chấp nhận tệp định dạng .pdf");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Dung lượng tệp CV không được vượt quá 5MB.");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.pdf$/i, ""));
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Vui lòng chọn tệp PDF trước khi tải lên.");
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      return;
    }

    setUploading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const created = await uploadResume(selectedFile, title, publishOnUpload, token);
      setResumes((prev) => {
        const updated = created.is_public
          ? prev.map((r) => ({ ...r, is_public: false }))
          : prev;
        return [created, ...updated].sort((a, b) => {
          if (a.is_public !== b.is_public) return a.is_public ? -1 : 1;
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
      });
      setSelectedFile(null);
      setTitle("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSuccessMsg(
        created.is_public
          ? `Đã tải lên "${created.title}" và bật hiển thị công khai.`
          : `Đã tải lên "${created.title}".`
      );
    } catch (err: any) {
      setError(err.message || "Tải lên CV thất bại.");
    } finally {
      setUploading(false);
    }
  };

  const handleTogglePublic = async (resume: Resume) => {
    const token = getAuthToken();
    if (!token) return;

    const nextValue = !resume.is_public;
    setTogglingId(resume.id);
    setError(null);
    setSuccessMsg(null);
    try {
      const updated = await toggleResumePublic(resume.id, nextValue, token);
      setResumes((prev) =>
        prev
          .map((item) => {
            if (item.id === updated.id) return updated;
            if (updated.is_public && item.is_public) return { ...item, is_public: false };
            return item;
          })
          .sort((a, b) => {
            if (a.is_public !== b.is_public) return a.is_public ? -1 : 1;
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          })
      );
      setSuccessMsg(
        updated.is_public
          ? `Đang hiển thị công khai bản CV "${updated.title}".`
          : `Đã tắt công khai CV "${updated.title}" — nút tải CV đã được ẩn trên trang blog.`
      );
    } catch (err: any) {
      setError(err.message || "Không thể cập nhật trạng thái công khai.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (resume: Resume) => {
    const confirmText = resume.is_public
      ? `CV "${resume.title}" đang được hiển thị công khai. Bạn có chắc muốn xóa vĩnh viễn không?`
      : `Bạn có chắc muốn xóa phiên bản CV "${resume.title}"?`;
    if (!window.confirm(confirmText)) return;

    const token = getAuthToken();
    if (!token) return;

    setDeletingId(resume.id);
    setError(null);
    setSuccessMsg(null);
    try {
      await deleteResume(resume.id, token);
      setResumes((prev) => prev.filter((r) => r.id !== resume.id));
      setSuccessMsg(`Đã xóa CV "${resume.title}".`);
    } catch (err: any) {
      setError(err.message || "Không thể xóa CV.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    if (!editingResume) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !savingEdit) {
        setEditingResume(null);
        setModalError(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingResume, savingEdit]);

  const handleStartEdit = (resume: Resume) => {
    setError(null);
    setSuccessMsg(null);
    setModalError(null);
    setEditingResume(resume);
    setEditingTitle(resume.title);
    setEditingFileBase(resume.file_name.replace(/\.pdf$/i, ""));
  };

  const handleCancelEdit = () => {
    if (savingEdit) return;
    setEditingResume(null);
    setEditingTitle("");
    setEditingFileBase("");
    setModalError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResume) return;

    const trimmedTitle = editingTitle.trim();
    const trimmedBase = editingFileBase.trim().replace(/\.pdf$/i, "");
    if (!trimmedTitle) {
      setModalError("Tên phiên bản CV không được để trống.");
      return;
    }
    if (!trimmedBase) {
      setModalError("Tên tệp PDF không được để trống.");
      return;
    }

    const nextFileName = `${trimmedBase}.pdf`;
    if (
      trimmedTitle === editingResume.title &&
      nextFileName === editingResume.file_name
    ) {
      handleCancelEdit();
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setModalError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      return;
    }

    setSavingEdit(true);
    setModalError(null);
    try {
      const updated = await updateResume(
        editingResume.id,
        { title: trimmedTitle, file_name: nextFileName },
        token
      );
      setResumes((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditingResume(null);
      setEditingTitle("");
      setEditingFileBase("");
      setSuccessMsg(`Đã cập nhật thông tin CV "${updated.title}".`);
    } catch (err: any) {
      setModalError(err.message || "Không thể cập nhật thông tin CV.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCopyPublicUrl = async () => {
    const url = `${window.location.origin}/resumes`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setError("Không thể sao chép liên kết.");
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          Quản lý CV
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Tải lên các phiên bản CV (PDF) và bật công khai cho 1 bản duy nhất hiển thị tải xuống trên blog
        </p>
      </div>

      {/* Floating Top-Right Toast Alerts */}
      {(error || successMsg) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 sm:right-6 z-50 flex flex-col items-end gap-2.5 pointer-events-none"
        >
          {error && (
            <div className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white border border-neutral-200 border-l-4 border-l-rose-500 shadow-lg shadow-neutral-900/10 w-fit max-w-md">
              <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <div className="min-w-0 pr-1">
                <p className="text-xs font-bold text-neutral-900 leading-tight">Có lỗi xảy ra</p>
                <p className="text-xs text-neutral-600 leading-snug mt-0.5 break-words">
                  {error}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                className="p-1 -mr-1 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0 self-start"
                aria-label="Đóng thông báo lỗi"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {successMsg && (
            <div className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white border border-neutral-200 border-l-4 border-l-emerald-500 shadow-lg shadow-neutral-900/10 w-fit max-w-md">
              <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <div className="min-w-0 pr-1">
                <p className="text-xs font-bold text-neutral-900 leading-tight">Thành công</p>
                <p className="text-xs text-neutral-600 leading-snug mt-0.5 break-words">
                  {successMsg}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSuccessMsg(null)}
                className="p-1 -mr-1 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0 self-start"
                aria-label="Đóng thông báo"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Currently Public CV Summary */}
      <div className="p-5 bg-white rounded-2xl border border-neutral-300/90 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  publicResume ? "bg-emerald-500" : "bg-neutral-300"
                }`}
              />
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                CV đang hiển thị công khai
              </span>
            </div>
            {publicResume ? (
              <>
                <p className="text-base font-bold text-neutral-900">
                  {publicResume.title}
                </p>
                <p className="text-xs text-neutral-500">
                  {publicResume.file_name} • {formatFileSize(publicResume.file_size)} •{" "}
                  {publicResume.download_count} lượt tải • Cập nhật{" "}
                  {new Date(publicResume.updated_at).toLocaleDateString("vi-VN")}
                </p>
              </>
            ) : (
              <p className="text-xs text-neutral-500">
                Hiện chưa có bản CV nào được bật công khai.
              </p>
            )}
          </div>

          {publicResume && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="/resumes?download=1"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                <span>Tải bản công khai</span>
              </a>
              <button
                type="button"
                onClick={handleCopyPublicUrl}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border shadow-sm transition-all cursor-pointer ${
                  copiedLink
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                    : "bg-white hover:bg-neutral-50 text-neutral-800 border-neutral-300 hover:border-neutral-400"
                }`}
              >
                {copiedLink ? (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                  </svg>
                )}
                <span>{copiedLink ? "Đã sao chép" : "Sao chép liên kết"}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Upload New CV Form */}
      <div className="p-6 bg-white rounded-2xl border border-neutral-300/90 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-neutral-900">Tải lên phiên bản CV mới</h2>
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                Tệp PDF (tối đa 5MB) *
              </label>
              <div className="flex items-center gap-2.5 h-[42px] px-2 rounded-xl bg-neutral-50 border border-neutral-300">
                <input
                  ref={fileInputRef}
                  id="cv-file-input"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="cv-file-input"
                  className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors"
                >
                  Chọn tệp PDF
                </label>
                <span className="text-xs text-neutral-500 truncate">
                  {selectedFile
                    ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                    : "Chưa chọn tệp nào"}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cv-title-input"
                className="block text-xs font-semibold text-neutral-700"
              >
                Tên gợi nhớ phiên bản
              </label>
              <input
                id="cv-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: CV Backend .NET - Tháng 12/2026"
                className="w-full h-[42px] px-3.5 text-sm rounded-xl bg-neutral-50 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-neutral-400"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2.5 text-xs font-medium text-neutral-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={publishOnUpload}
                onChange={(e) => setPublishOnUpload(e.target.checked)}
                className="w-4 h-4 rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Hiển thị công khai ngay sau khi tải lên (tự tắt bản cũ nếu có)</span>
            </label>

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="px-5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold transition-all disabled:opacity-50 cursor-pointer shrink-0"
            >
              {uploading ? "Đang tải lên..." : "Tải lên"}
            </button>
          </div>
        </form>
      </div>

      {/* Resumes List Table */}
      <div className="bg-white rounded-2xl border border-neutral-300/90 shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-neutral-400 text-sm">
            Đang tải danh sách CV...
          </div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-12 text-neutral-400 text-sm">
            Chưa có phiên bản CV nào được tải lên.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-neutral-50/80 border-b border-neutral-300/80 text-neutral-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Phiên bản CV</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Dung lượng</th>
                  <th className="py-3 px-4 hidden md:table-cell text-center">Lượt tải</th>
                  <th className="py-3 px-4 text-center">Công khai</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {resumes.map((resume) => {
                  const isToggling = togglingId === resume.id;
                  return (
                    <tr key={resume.id} className="group hover:bg-neutral-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-neutral-900 flex items-center gap-2">
                          <span>{resume.title}</span>
                          {resume.is_public && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Đang công khai
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-neutral-500 font-mono mt-0.5">
                          {resume.file_name} •{" "}
                          {new Date(resume.created_at).toLocaleDateString("vi-VN")}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 hidden sm:table-cell text-xs text-neutral-600 whitespace-nowrap">
                        {formatFileSize(resume.file_size)}
                      </td>

                      <td className="py-3.5 px-4 hidden md:table-cell text-xs text-neutral-600 whitespace-nowrap text-center tabular-nums">
                        {resume.download_count}
                      </td>

                      {/* Public Toggle Switch */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={resume.is_public}
                          aria-label={`Bật hoặc tắt công khai cho ${resume.title}`}
                          disabled={isToggling}
                          onClick={() => handleTogglePublic(resume)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                            resume.is_public ? "bg-emerald-500" : "bg-neutral-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                              resume.is_public ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(resume)}
                            className="inline-flex items-center justify-center p-1.5 rounded-lg bg-white hover:bg-amber-50 text-neutral-600 hover:text-amber-700 border border-neutral-300 hover:border-amber-300 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all cursor-pointer"
                            title="Chỉnh sửa tên phiên bản & tên tệp PDF"
                            aria-label={`Chỉnh sửa ${resume.title}`}
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                            </svg>
                          </button>
                          <a
                            href={`/resumes/${resume.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-300 hover:border-neutral-400 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all cursor-pointer"
                            title="Xem trước PDF"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>Xem</span>
                          </a>
                          <a
                            href={`/resumes/${resume.id}?download=1`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-blue-50/80 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 hover:border-blue-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all cursor-pointer"
                            title="Tải xuống PDF"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                            </svg>
                            <span>Tải</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(resume)}
                            disabled={deletingId === resume.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-rose-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all disabled:opacity-50 cursor-pointer"
                            title="Xóa phiên bản CV"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                            <span>{deletingId === resume.id ? "Đang xóa..." : "Xóa"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit CV Modal */}
      {editingResume && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-[1px]"
          onClick={handleCancelEdit}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-neutral-300 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-base font-bold text-neutral-900">
                  Chỉnh sửa thông tin CV
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Đổi tên hiển thị trong CMS và tên tệp PDF khi người dùng tải về
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={savingEdit}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                aria-label="Đóng hộp thoại"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {modalError}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="modal-cv-title"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Tên phiên bản CV *
                </label>
                <input
                  id="modal-cv-title"
                  type="text"
                  autoFocus
                  required
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  placeholder="Ví dụ: CV Backend .NET - Tháng 12/2026"
                  className="w-full h-[42px] px-3.5 text-sm rounded-xl bg-neutral-50 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="modal-cv-filename"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Tên tệp PDF khi tải về *
                </label>
                <div className="flex items-center h-[42px] rounded-xl bg-neutral-50 border border-neutral-300 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 overflow-hidden transition-all">
                  <input
                    id="modal-cv-filename"
                    type="text"
                    required
                    value={editingFileBase}
                    onChange={(e) => setEditingFileBase(e.target.value)}
                    placeholder="Phan-Trong-Huy-Backend-Developer-CV"
                    className="flex-1 h-full px-3.5 text-sm font-mono bg-transparent focus:outline-none"
                  />
                  <span className="px-3 h-full flex items-center text-xs font-mono font-semibold text-neutral-500 bg-neutral-200/70 border-l border-neutral-300 select-none">
                    .pdf
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500">
                  Tên tệp tải về:{" "}
                  <span className="font-mono text-neutral-700">
                    {(editingFileBase.trim().replace(/\.pdf$/i, "") || "resume")}.pdf
                  </span>
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingEdit || !editingTitle.trim() || !editingFileBase.trim()}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {savingEdit ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
