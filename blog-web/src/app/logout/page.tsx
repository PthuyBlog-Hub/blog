"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { clearAuthToken } from "@/lib/auth";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    clearAuthToken();
    router.replace("/");
    router.refresh();
  }, [router]);

  return null;
}
