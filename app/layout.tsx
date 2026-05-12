import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Graph Interview - Luyện phỏng vấn bằng đồ thị",
  description:
    "Webapp luyện phỏng vấn theo hướng thiết kế hệ thống / giải quyết vấn đề / debug, kéo thả ráp lại kiến trúc.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
