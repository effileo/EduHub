"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { GraduationCap, Presentation, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

interface SlideData {
  role: string;
  icon: typeof GraduationCap;
  image: string;
  imageAlt: string;
}

const SLIDES: SlideData[] = [
  {
    role: "Student",
    icon: GraduationCap,
    image: "/images/real/role-student.jpg",
    imageAlt: "University students actively collaborating with laptops and study notes in a campus learning space",
  },
  {
    role: "Lecturer",
    icon: Presentation,
    image: "/images/real/role-lecturer.jpg",
    imageAlt: "University lecturer delivering an interactive presentation to students in a modern lecture hall",
  },
  {
    role: "Administrator",
    icon: ShieldCheck,
    image: "/images/real/role-admin.jpg",
    imageAlt: "Academic administrators and technology coordinators collaborating at computer workstations",
  },
];

const SLIDE_DURATION = 5000; // 5 seconds per slide
const TICK_INTERVAL = 50; // update progress every 50ms

export default function AboutRoleSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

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

  // IntersectionObserver: trigger once when scrolled into view
  useEffect(() => {
    const target = sectionRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  // Timer and progress tick
  useEffect(() => {
    // If not yet in view, or reduced motion is enabled, do not auto-advance
    if (!hasEntered || prefersReducedMotion) return;

    let isTabVisible = !document.hidden;

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const interval = setInterval(() => {
      if (isHovered || !isTabVisible) {
        return; // paused
      }

      setProgress((prev) => {
        const next = prev + (TICK_INTERVAL / SLIDE_DURATION) * 100;
        if (next >= 100) {
          setActiveSlide((curr) => (curr + 1) % SLIDES.length);
          return 0;
        }
        return next;
      });
    }, TICK_INTERVAL);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [hasEntered, isHovered, prefersReducedMotion]);

  const handleSelectSlide = useCallback((index: number) => {
    setActiveSlide(index);
    setProgress(0);
  }, []);

  const ActiveIcon = SLIDES[activeSlide].icon;

  return (
    <section 
      id="about" 
      ref={sectionRef} 
      className="py-24 sm:py-32 max-w-[1200px] mx-auto px-6"
    >
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        
        {/* Left: Interactive Role Image Slider Card */}
        <div className="relative order-2 lg:order-1">
          <div 
            ref={cardRef}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={cn(
              "relative w-full rounded-[28px] overflow-hidden border border-[#E3E7EE] bg-white shadow-[0_16px_40px_rgba(18,128,107,0.06)] transition-all duration-700 ease-out select-none",
              hasEntered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            )}
          >
            {/* Aspect container with stable dimensions (no layout shift) */}
            <div className="relative aspect-[4/3] sm:aspect-[16/12] w-full overflow-hidden bg-[#0E4F45]">
              {/* Slides */}
              {SLIDES.map((slide, idx) => {
                const isActive = activeSlide === idx;
                return (
                  <div
                    key={slide.role}
                    className={cn(
                      "absolute inset-0 transition-opacity duration-700 ease-in-out pointer-events-none overflow-hidden",
                      isActive ? "opacity-100 z-10" : "opacity-0 z-0"
