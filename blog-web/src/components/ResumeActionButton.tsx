"use client";

import React, { useEffect, useState } from "react";
import { getActiveResume } from "@/lib/api";
import type { Resume } from "@/types";

interface ResumeActionButtonProps {
  variant: "header" | "about-inline" | "about-cta";
}

export default function ResumeActionButton({ variant }: ResumeActionButtonProps) {
  const [resume, setResume] = useState<Resume | null>(null);

  useEffect(() => {
    let active = true;
    getActiveResume().then((data) => {
      if (active) setResume(data);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!resume) return null;

  const downloadUrl = "/resumes?download=1";

  const downloadIcon = (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
  );

  if (variant === "header") {
    return (
      <a
        href={downloadUrl}
        className="ml-1 sm:ml-2 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-sm"
        title={`Tải xuống ${resume.file_name}`}
      >
        {downloadIcon}
        <span>Tải CV</span>
      </a>
    );
  }

  if (variant === "about-inline") {
    return (
      <a
        href={downloadUrl}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors shadow-sm"
        title={`Tải xuống ${resume.file_name}`}
      >
        {downloadIcon}
        <span>Tải CV (PDF)</span>
      </a>
    );
  }

  return (
    <a
      href={downloadUrl}
      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-500 transition-colors"
      title={`Tải xuống ${resume.file_name}`}
    >
      {downloadIcon}
      <span>Tải CV (PDF)</span>
    </a>
  );
}
