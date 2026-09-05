"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { 
  ArrowRight, 
  GraduationCap, 
  Presentation, 
  ShieldCheck 
} from "lucide-react";
import { SectionHeading, Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface PortalItem {
  num: string;
  role: "student" | "lecturer" | "admin";
  title: string;
  description: string;
  buttonText: string;
  icon: typeof GraduationCap;
}

const PORTALS: PortalItem[] = [
  {
    num: "01",
    role: "student",
    title: "Student Hub",
    description: "Your semester, at a glance.",
    buttonText: "Access Student Hub",
    icon: GraduationCap,
  },
  {
    num: "02",
    role: "lecturer",
    title: "Lecturer Portal",
    description: "Your classroom, under control.",
    buttonText: "Access Lecturer Portal",
    icon: Presentation,
  },
  {
    num: "03",
    role: "admin",
    title: "Admin Console",
    description: "Your campus, in full view.",
    buttonText: "Access Admin Console",
    icon: ShieldCheck,
  },
];

export default function ChooseYourDoorSection() {
  const [hasEntered, setHasEntered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // IntersectionObserver for entrance stagger
  useEffect(() => {
    if (!sectionRef.current) return;

    if (prefersReducedMotion) {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  // Mouse spotlight tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    e.currentTarget.style.setProperty("--mouse-x", "-500px");
    e.currentTarget.style.setProperty("--mouse-y", "-500px");
  };

  return (
    <section 
      ref={sectionRef}
      className="relative py-24 sm:py-32 overflow-hidden bg-[#FAFAF9]"
    >
      {/* Background Soft Depth Blobs & Dot Grid */}
      <div 
        aria-hidden="true" 
        className="absolute top-12 left-[12%] w-[500px] h-[500px] bg-[#12806B]/[0.038] rounded-full blur-[110px] pointer-events-none" 
      />
      <div 
        aria-hidden="true" 
        className="absolute bottom-12 right-[12%] w-[450px] h-[450px] bg-[#F45B3B]/[0.026] rounded-full blur-[100px] pointer-events-none" 
      />
      <div 
        aria-hidden="true" 
        className="absolute inset-0 bg-[radial-gradient(#1C1917_0.75px,transparent_0.75px)] [background-size:24px_24px] opacity-[0.22] pointer-events-none" 
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-6">
        {/* Entrance: Heading block */}
        <div 
          className={cn(
            "transition-all duration-700 ease-out",
            hasEntered || prefersReducedMotion
              ? "opacity-100 translate-y-0" 
              : "opacity-0 translate-y-6"
          )}
        >
          <SectionHeading
            badge="One campus. Three doors."
            title="Choose your door."
            subtitle="Direct role-based portals with customized toolkits, intuitive workflows, and dedicated security."
            align="center"
          />
        </div>

        {/* Portals Grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PORTALS.map((portal, idx) => {
            const Icon = portal.icon;
            const staggerDelay = idx === 0 ? "delay-100" : idx === 1 ? "delay-200" : "delay-300";

            return (
              <div
                key={portal.title}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className={cn(
                  "group relative rounded-[24px] border border-[#E3E7EE] bg-white p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ease-out outline-none select-none",
                  !prefersReducedMotion && "hover:-translate-y-1.5 focus-within:-translate-y-1.5 hover:shadow-[0_20px_42px_rgba(18,128,107,0.12),0_4px_12px_rgba(0,0,0,0.04)] focus-within:shadow-[0_20px_42px_rgba(18,128,107,0.12)] active:scale-[0.99]",
                  hasEntered || prefersReducedMotion
                    ? "opacity-100 translate-y-0" 
                    : "opacity-0 translate-y-8",
                  staggerDelay
                )}
                style={{
                  ["--mouse-x" as any]: "-500px",
                  ["--mouse-y" as any]: "-500px",
                }}
              >
                {/* Cursor-Following Spotlight Overlay */}
                {!prefersReducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[24px] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 z-0"
                    style={{
                      background:
                        "radial-gradient(420px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(18, 128, 107, 0.08), transparent 75%)",
                    }}
                  />
                )}

                {/* Cursor Border Highlight */}
                {!prefersReducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-px rounded-[25px] border border-transparent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 z-10"
                    style={{
                      background:
                        "radial-gradient(280px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(18, 128, 107, 0.35), transparent 70%) border-box",
                      WebkitMask:
                        "linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)",
                      WebkitMaskComposite: "destination-out",
                      maskComposite: "exclude",
                    }}
                  />
                )}

                {/* Card Top: Doorway Arch with Mini Preview */}
                <div className="relative z-10">
                  <div className="relative w-full h-[142px] sm:h-[174px] rounded-t-[36px] sm:rounded-t-[44px] rounded-b-[14px] overflow-hidden border border-[#12806B]/15 bg-gradient-to-b from-[#E3F2EF]/85 via-[#E3F2EF]/45 to-[#F0FDFA]/25 flex flex-col items-center justify-center p-4 transition-all duration-300 group-hover:border-[#12806B]/35">
                    
                    {/* Top Left Icon Badge */}
                    <div className="absolute top-3 left-3 w-8 h-8 rounded-[10px] bg-white/95 backdrop-blur-sm border border-[#12806B]/20 text-[#12806B] flex items-center justify-center shadow-xs z-20 group-hover:scale-105 transition-transform duration-300">
                      <Icon size={16} />
                    </div>

                    {/* Top Right Quiet Number Label */}
                    <span className="absolute top-3.5 right-4 font-mono text-xs font-semibold text-[#5E6573]/50 group-hover:text-[#12806B] transition-colors duration-200 z-20">
                      {portal.num}
                    </span>

                    {/* Warm Light Glow from the Bottom ("The Arch Opens") */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-32 bg-[radial-gradient(ellipse_at_bottom,rgba(244,91,59,0.24),transparent_70%)] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none z-10"
                    />

                    {/* Mini Preview Container (Decorative, aria-hidden) */}
                    <div
                      aria-hidden="true"
                      className={cn(
                        "relative z-10 w-full h-full flex flex-col items-center justify-center pt-3 pb-2 transition-transform duration-300",
                        !prefersReducedMotion && "group-hover:scale-[1.04]"
                      )}
                    >
                      {/* 1. STUDENT ARCH: 100% attendance ring + 4-digit boxes */}
                      {portal.role === "student" && (
                        <>
                          <div className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center mb-2.5 sm:mb-3">
                            <svg 
                              className={cn(
                                "w-full h-full -rotate-90 transform",
                                !prefersReducedMotion && "animate-ring-breathe"
                              )} 
                              viewBox="0 0 48 48"
                            >
                              <circle
                                cx="24"
                                cy="24"
                                r="19"
                                fill="none"
                                stroke="#E3E7EE"
                                strokeWidth="4"
                              />
                              <circle
                                cx="24"
                                cy="24"
                                r="19"
                                fill="none"
                                stroke="#12806B"
                                strokeWidth="4"
                                strokeDasharray="119.38"
                                strokeDashoffset="0"
                                strokeLinecap="round"
                                className="transition-all duration-500 group-hover:stroke-[#0E6857]"
                              />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-[11px] sm:text-xs font-bold text-[#12806B] tabular-nums tracking-tight">
                                100%
                              </span>
                            </div>
                          </div>

                          {/* 4 Digit Boxes */}
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            {["4", "8", "1", "9"].map((digit, i) => (
                              <div
                                key={i}
                                className="w-7 h-7 sm:w-8 sm:h-8 rounded-[7px] bg-white/95 border border-[#12806B]/25 text-[#12806B] font-mono text-xs sm:text-sm font-semibold flex items-center justify-center shadow-2xs group-hover:border-[#12806B] group-hover:bg-[#F0FDFA] group-hover:-translate-y-0.5 transition-all duration-200"
                                style={{ transitionDelay: `${i * 35}ms` }}
                              >
                                {digit}
                              </div>
                            ))}
                          </div>
                        </>
                      )}

                      {/* 2. LECTURER ARCH: check-in code chip + depleting countdown bar */}
                      {portal.role === "lecturer" && (
                        <>
                          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 border border-[#12806B]/25 shadow-2xs group-hover:border-[#12806B]/50 transition-colors">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                            </span>
                            <span className="text-[11px] sm:text-xs font-semibold text-[#14171F] font-mono tracking-wide">
                              CODE: 7294
                            </span>
                          </div>

                          {/* Countdown Bar */}
                          <div className="w-36 sm:w-42 h-1.5 bg-[#E3E7EE] rounded-full overflow-hidden mt-3 shadow-inner">
                            <div 
                              className={cn(
                                "h-full bg-gradient-to-r from-[#12806B] to-[#1A8F7A] rounded-full origin-left",
                                !prefersReducedMotion && "animate-countdown-deplete"
                              )} 
                            />
                          </div>

                          <div className="flex items-center justify-between w-36 sm:w-42 mt-1.5 text-[10px] text-[#5E6573] font-medium">
                            <span>Expiring code</span>
                            <span className="tabular-nums">60s loop</span>
                          </div>
                        </>
                      )}

                      {/* 3. ADMIN ARCH: 3 mini chart bars + 2 audit log rows */}
                      {portal.role === "admin" && (
                        <>
                          {/* Mini Chart */}
                          <div className="flex items-end gap-2 h-8 sm:h-9 mb-2.5">
                            <div 
                              className={cn(
                                "w-3 h-5 rounded-t-[3px] bg-[#12806B]/50 group-hover:h-6 transition-all duration-300",
                                !prefersReducedMotion && "animate-bar-wave-1"
                              )} 
                            />
                            <div 
                              className={cn(
                                "w-3 h-8 rounded-t-[3px] bg-[#12806B] group-hover:h-9 transition-all duration-300",
                                !prefersReducedMotion && "animate-bar-wave-2"
                              )} 
                            />
                            <div 
                              className={cn(
                                "w-3 h-6 rounded-t-[3px] bg-[#12806B]/75 group-hover:h-7 transition-all duration-300",
                                !prefersReducedMotion && "animate-bar-wave-3"
                              )} 
                            />
                          </div>

                          {/* Audit Rows */}
                          <div className="w-full max-w-[190px] space-y-1">
                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-[5px] bg-white/95 border border-[#E3E7EE] text-[9.5px] font-mono text-[#57534E] shadow-2xs truncate">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                              <span className="truncate">Audit #1042 verified</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-[5px] bg-white/80 border border-[#E3E7EE] text-[9.5px] font-mono text-[#57534E] shadow-2xs truncate">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#12806B] shrink-0" />
                              <span className="truncate">Role policy enforced</span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Card Title & Description */}
                  <div className="mt-5 sm:mt-6">
                    <h3 className="font-semibold text-xl text-[#14171F] group-hover:text-[#12806B] transition-colors duration-200">
                      {portal.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#5E6573] leading-relaxed">
                      {portal.description}
                    </p>
                  </div>
                </div>

                {/* Card Bottom: Divider & Solid-Hover Button */}
                <div className="relative z-10 mt-7 sm:mt-8 pt-5 border-t border-[#E3E7EE]">
                  <Button
                    href={`/login?role=${portal.role}`}
                    variant="secondary"
                    size="sm"
                    fullWidth
                    iconRight={
                      <ArrowRight 
                        size={15} 
                        className="transition-transform duration-200 group-hover:translate-x-1" 
                      />
                    }
                    className="group-hover:bg-[#12806B] group-hover:text-white group-hover:border-[#12806B] group-hover:shadow-[0_4px_16px_rgba(18,128,107,0.25)] transition-all duration-200"
                  >
                    {portal.buttonText}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

