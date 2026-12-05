import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ThinkMate — Patient First-Semester CS & Web Tutor",
  description:
    "A patient learning companion for first-semester B.Tech students practicing Binary Search, HTML, CSS, and JavaScript—with guiding questions and up to two hints per problem.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#faf9f6] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
