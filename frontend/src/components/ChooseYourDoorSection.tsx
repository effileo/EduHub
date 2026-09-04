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
