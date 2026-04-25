import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "慢病用药小管家",
  description: "慢病用药计划、服药提醒、库存记录与复诊管理工具",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
