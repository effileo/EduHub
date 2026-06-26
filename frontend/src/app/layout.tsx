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
