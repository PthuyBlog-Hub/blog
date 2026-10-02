import type { Metadata } from "next";
import PublicShell from "@/components/PublicShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Phan Trọng Huy | Backend Developer Blog",
  description: "Blog cá nhân chia sẻ về Golang, PostgreSQL, Docker, Kiến trúc phần mềm và Web Development.",
  authors: [{ name: "Phan Trọng Huy", url: "https://github.com/PthuyBlog-Hub" }],
  keywords: ["Golang", "Next.js", "Docker", "PostgreSQL", "Backend Developer", "Phan Trọng Huy"],
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900 antialiased selection:bg-blue-100 selection:text-blue-900">
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
