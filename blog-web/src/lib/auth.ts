"use client";

export function getAuthToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(^|;)\s*admin_token=([^;]+)/);
  return match ? decodeURIComponent(match[2]) : null;
}

export function setAuthToken(token: string) {
  document.cookie = `admin_token=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
}

export function clearAuthToken() {
  document.cookie = "admin_token=; path=/; max-age=0; SameSite=Lax";
}
