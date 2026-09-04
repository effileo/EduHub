import React from "react";
import Image from "next/image";
import { 
  Sparkles, 
  ArrowUpRight, 
  ArrowRight, 
  Users, 
  CheckCircle2, 
  Clock 
} from "lucide-react";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import AboutRoleSection from "@/components/AboutRoleSection";
import ChooseYourDoorSection from "@/components/ChooseYourDoorSection";
import CampusFaqSection from "@/components/CampusFaqSection";
import SiteFooter from "@/components/SiteFooter";
import { 
  Button, 
  Card, 
  Badge, 
  SectionHeading 
} from "@/components/ui";
import { APP_NAME } from "@/lib/constants";

const features = [
  {
    icon: CheckCircle2,
    title: "Four digits. You're in.",
    description: "Enter the code from the board or scan the QR on screen. Codes expire, so nobody signs in for a friend.",
  },
  {
    icon: Clock,
    title: "Skip the hallway.",
    description: "See who is online, join the queue, and watch your place move up. Walk over when it's your turn.",
  },
  {
    icon: Users,
    title: "Find your people.",
    description: "Join a study pod for the courses you actually take, with notes, links and session times in one thread.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#14171F] overflow-x-hidden">
      {/* Floating Pill Glass Navbar */}
      <SiteNav />

      {/* 1. HERO SECTION (Full-bleed Background Image with Dark Brand Overlay) */}
      <section className="relative min-h-[85vh] lg:min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#0E4F45]">
        {/* Full-bleed Background Photo */}
        <Image
          src="/images/hero-ethiopia-education.jpg"
          alt="Ethiopian university students studying together in a modern library"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[75%_center] lg:object-[80%_center] select-none pointer-events-none"
        />

        {/* Dark Brand Overlay (88% left fading to ~58% right) */}
        <div 
          className="absolute inset-0 bg-gradient-to-r from-[#0E4F45]/92 via-[#0E4F45]/85 to-[#0E4F45]/60 sm:from-[#0E4F45]/90 sm:via-[#0E4F45]/82 sm:to-[#0E4F45]/58 pointer-events-none" 
        />

        {/* Soft bottom edge blend into page background */}
        <div 
          className="absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-t from-[#F5F6FA] via-[#F5F6FA]/20 to-transparent pointer-events-none z-10" 
        />

        {/* Subtle decorative plus marks in accent coral */}
        <div aria-hidden="true" className="absolute top-1/4 right-1/4 text-[#F45B3B]/30 font-mono text-2xl select-none pointer-events-none z-10">+</div>
        <div aria-hidden="true" className="absolute bottom-1/3 left-8 text-[#F45B3B]/25 font-mono text-xl select-none pointer-events-none z-10 hidden sm:block">+</div>

        {/* Hero Content Container */}
        <div className="relative z-20 max-w-[1200px] w-full mx-auto px-6 pt-32 pb-24 sm:pt-40 sm:pb-28 lg:pt-36 lg:pb-32 flex flex-col justify-center min-h-[85vh] lg:min-h-screen">
          <div className="max-w-[640px] flex flex-col items-start text-left animate-in fade-in slide-in-from-bottom-4 duration-700 motion-reduce:animate-none">
            
            {/* Translucent white badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white font-semibold text-xs sm:text-sm mb-6 shadow-xs">
              <Sparkles size={14} className="text-[#F45B3B]" />
              <span>Campus, in real time</span>
            </div>

            {/* Headline */}
            <h1 className="font-semibold text-4xl sm:text-5xl lg:text-6xl text-white leading-tight tracking-tight">
              Be counted. Be <span className="text-[#F45B3B]">heard</span>. Be ahead.
            </h1>

            {/* Subtext */}
            <p className="mt-6 text-base sm:text-lg text-white/90 leading-relaxed max-w-[560px]">
              Attendance in four digits. Office hours with a line you can see. Feedback that stays anonymous. One platform for the whole campus.
            </p>

            {/* Full-pill Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-white text-[#12806B] font-semibold text-sm sm:text-base shadow-[0_10px_24px_rgba(0,0,0,0.18)] hover:bg-white/95 hover:scale-[1.02] active:scale-[0.98] transition-all min-h-[44px]"
              >
                <span>Get started</span>
                <ArrowUpRight size={18} />
              </Link>

              <Link
                href="/features"
                className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-[#F45B3B] text-white font-semibold text-sm sm:text-base shadow-[0_10px_24px_rgba(244,91,59,0.3)] hover:bg-[#E24A2B] hover:scale-[1.02] active:scale-[0.98] transition-all min-h-[44px]"
              >
                <span>See how it works</span>
              </Link>
            </div>

            {/* Translucent White "Log in as" Role Chips */}
            <div className="mt-8 flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs">
              <span className="text-white/80 font-medium mr-1">Log in as:</span>
              <Link
                href="/student"
                className="px-3.5 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-white font-semibold backdrop-blur-sm transition-all hover:scale-105"
              >
                Student
              </Link>
              <Link
                href="/lecturer"
                className="px-3.5 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-white font-semibold backdrop-blur-sm transition-all hover:scale-105"
              >
                Lecturer
