"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  ChevronDown, 
  Menu, 
  X, 
  GraduationCap, 
  Presentation, 
  ShieldCheck 
} from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import Button from "./ui/Button";

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalsOpen, setPortalsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isOverHero = pathname === "/" && !scrolled;

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4 transition-all duration-300">
      <nav
        className={`mx-auto flex max-w-[1200px] items-center justify-between rounded-pill px-5 sm:px-6 py-2.5 transition-all duration-300 ${
          isOverHero
            ? "bg-white/15 backdrop-blur-md border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.2)]"
            : scrolled
              ? "bg-white/92 backdrop-blur-xl border border-[#12806B]/20 shadow-[0_12px_36px_rgba(18,128,107,0.08)]"
              : "bg-white/92 backdrop-blur-xl border border-[#E3E7EE] shadow-[0_8px_24px_rgba(18,128,107,0.04)]"
        }`}
      >
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-[8px] bg-gradient-to-tr from-[#12806B] to-[#1A8F7A] flex items-center justify-center text-white text-xs font-semibold shadow-md shadow-[#12806B]/20 group-hover:scale-105 transition-transform">
            <span>Q</span>
          </div>
          <span className={`text-xl font-semibold tracking-normal transition-colors duration-200 ${
            isOverHero ? "text-white" : "text-[#12806B]"
          }`}>
            {APP_NAME}
          </span>
        </Link>

        {/* Center Navigation Links with active coral dot */}
        <div className={`hidden lg:flex items-center gap-8 text-sm font-semibold transition-colors duration-200 ${
          isOverHero ? "text-white/85" : "text-[#5E6573]"
        }`}>
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 transition-colors duration-200 ${
              isOverHero
                ? "text-white font-semibold"
                : pathname === "/" ? "text-[#12806B] font-semibold" : "hover:text-[#12806B]"
            }`}
          >
            {pathname === "/" && <span className="w-1.5 h-1.5 rounded-full bg-[#F45B3B]" />}
            <span>Home</span>
          </Link>
          <Link
            href="/features"
            className={`inline-flex items-center gap-1.5 transition-colors duration-200 ${
              isOverHero
                ? "hover:text-white"
                : pathname === "/features" ? "text-[#12806B] font-semibold" : "hover:text-[#12806B]"
            }`}
          >
            {pathname === "/features" && <span className="w-1.5 h-1.5 rounded-full bg-[#F45B3B]" />}
            <span>Features</span>
          </Link>

          {/* Portals Dropdown */}
          <div className="relative" onMouseLeave={() => setPortalsOpen(false)}>
            <button
              onClick={() => setPortalsOpen(!portalsOpen)}
              onMouseEnter={() => setPortalsOpen(true)}
              className={`flex items-center gap-1.5 py-1 transition-colors cursor-pointer font-semibold ${
                isOverHero ? "text-white/85 hover:text-white" : "text-[#5E6573] hover:text-[#12806B]"
              }`}
            >
              <span>Portals</span>
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${portalsOpen ? "rotate-180" : ""}`}
              />
            </button>

            {portalsOpen && (
              <div
                className="absolute top-full left-1/2 -translate-x-1/2 pt-3 w-64 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                onMouseEnter={() => setPortalsOpen(true)}
              >
                <div className="bg-white/95 backdrop-blur-xl border border-[#E3E7EE] shadow-[0_16px_40px_rgba(18,128,107,0.10)] rounded-[20px] p-2 space-y-1">
                  <Link
                    href="/student"
                    onClick={() => setPortalsOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-[12px] text-xs font-medium text-[#14171F] hover:bg-[#E3F2EF] hover:text-[#12806B] transition-all group"
                  >
                    <div className="w-8 h-8 rounded-[8px] bg-[#E3F2EF] text-[#12806B] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <GraduationCap size={16} />
                    </div>
                    <div>
                      <p className="font-semibold text-[#14171F]">Student Hub</p>
                      <p className="text-[10px] text-[#5E6573] font-normal">Vitals, check-ins, study pods</p>
                    </div>
                  </Link>

                  <Link
                    href="/lecturer"
                    onClick={() => setPortalsOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-[12px] text-xs font-medium text-[#14171F] hover:bg-[#E3F2EF] hover:text-[#12806B] transition-all group"
                  >
                    <div className="w-8 h-8 rounded-[8px] bg-[#E3F2EF] text-[#12806B] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Presentation size={16} />
                    </div>
                    <div>
                      <p className="font-semibold text-[#14171F]">Lecturer Portal</p>
                      <p className="text-[10px] text-[#5E6573] font-normal">Session launcher & queues</p>
                    </div>
                  </Link>

                  <Link
                    href="/overview"
                    onClick={() => setPortalsOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-[12px] text-xs font-medium text-[#14171F] hover:bg-[#E3F2EF] hover:text-[#12806B] transition-all group"
                  >
                    <div className="w-8 h-8 rounded-[8px] bg-[#E3F2EF] text-[#12806B] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <ShieldCheck size={16} />
                    </div>
                    <div>
                      <p className="font-semibold text-[#14171F]">Admin Console</p>
                      <p className="text-[10px] text-[#5E6573] font-normal">Departments, users, audits</p>
                    </div>
                  </Link>
                </div>
