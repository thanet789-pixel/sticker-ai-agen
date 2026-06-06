import type { Metadata } from "next";
import { Mitr, Itim, Geist_Mono } from "next/font/google";
import "./globals.css";

const mitr = Mitr({
  weight: ["300", "400", "500", "600"],
  subsets: ["thai", "latin"],
  variable: "--font-mitr",
});

const itim = Itim({
  weight: ["400"],
  subsets: ["thai", "latin"],
  variable: "--font-itim",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StickerAI Studio - ระบบสร้างชุดสติกเกอร์ LINE ด้วย AI",
  description: "สร้างชุดสติกเกอร์ LINE ครบเซ็ต คุณภาพสูง คุมธีมหน้าตัวละคร ได้ในไม่กี่นาทีด้วย AI พร้อมระบบลบพื้นหลังโปร่งใสและแพ็กเกจไฟล์ ZIP ส่งขายได้ทันที",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${mitr.variable} ${itim.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
