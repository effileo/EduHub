import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/lib/AuthContext";
import { FetchInterceptor } from "@/components/FetchInterceptor";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Qelem: Academic Engagement & Campus Platform",
  description: "Real-time academic management, smart attendance check-in, live office hours, and collaborative study groups.",
  openGraph: {
    title: "Qelem: Academic Engagement & Campus Platform",
    description: "Real-time academic management, smart attendance check-in, live office hours, and collaborative study groups.",
    siteName: "Qelem",
  },
  twitter: {
    card: "summary_large_image",
    title: "Qelem: Academic Engagement & Campus Platform",
    description: "Real-time academic management, smart attendance check-in, live office hours, and collaborative study groups.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${inter.variable}`}>
      <body className="min-h-full font-sans bg-[#FAFAF9] text-[#1C1917] selection:bg-[#0F766E] selection:text-white">
        <AuthProvider>
          <FetchInterceptor />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
