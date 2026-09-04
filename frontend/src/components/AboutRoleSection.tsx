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
                    )}
                  >
                    <Image
                      src={slide.image}
                      alt={slide.imageAlt}
                      fill
                      priority={false}
                      loading={idx === 0 ? "eager" : "lazy"}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center will-change-transform"
                      style={{
                        transform: isActive && !prefersReducedMotion ? "scale(1.06)" : "scale(1)",
                        transition: prefersReducedMotion 
                          ? "opacity 700ms ease-in-out" 
                          : "transform 5000ms ease-out, opacity 700ms ease-in-out",
                      }}
                    />
                  </div>
                );
              })}

              {/* Bottom Subtle Dark Gradient Overlay for Contrast */}
              <div 
                aria-hidden="true" 
                className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/70 via-black/30 to-transparent z-15 pointer-events-none" 
              />

              {/* Bottom Left Frosted Glass Caption Pill */}
              <div 
                className="absolute bottom-9 left-5 sm:left-6 z-20 flex items-center"
                aria-live="polite"
              >
                <div 
                  key={activeSlide}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/25 backdrop-blur-md border border-white/25 shadow-md text-white animate-in fade-in slide-in-from-bottom-1 duration-300 transition-all"
                >
                  <ActiveIcon size={14} className="text-white shrink-0" />
                  <span className="text-xs font-semibold text-white tracking-wide">
                    {SLIDES[activeSlide].role}
                  </span>
                </div>
              </div>

              {/* Bottom Segmented Progress Indicator (3 segments) */}
              <div 
                className="absolute bottom-3 inset-x-5 sm:inset-x-6 z-20 flex items-center gap-2"
                role="tablist"
                aria-label="Role slides navigation"
              >
                {SLIDES.map((slide, idx) => {
                  const isActive = activeSlide === idx;
                  const isPast = activeSlide > idx;
                  const fillWidth = isActive ? `${progress}%` : isPast ? "100%" : "0%";

                  return (
                    <button
                      key={slide.role}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Slide ${idx + 1}: ${slide.role}`}
                      onClick={() => handleSelectSlide(idx)}
                      className="flex-1 py-2 cursor-pointer group focus:outline-none rounded-full"
                    >
                      <div className="h-1 w-full bg-white/35 group-hover:bg-white/50 backdrop-blur-xs rounded-full overflow-hidden transition-colors">
                        <div
                          className="h-full bg-white rounded-full transition-all duration-75"
                          style={{
                            width: fillWidth,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Value Copy with Coral Underline Accent & Stat Counters */}
        <div className="order-1 lg:order-2 flex flex-col items-start text-left">
          <Badge variant="coral" className="mb-4">
            Built for Three Roles
          </Badge>

          <h2 className="font-semibold text-3xl sm:text-4xl lg:text-5xl text-[#14171F] tracking-tight leading-tight">
            One Campus.<br />Every Voice.
          </h2>
          <div className="h-1.5 w-14 rounded-full bg-[#F45B3B] mt-4" />

          {/* Synchronized Paragraph: Highlights active sentence */}
          <p className="mt-6 text-base sm:text-lg leading-relaxed">
            <span
              className={cn(
                "transition-colors duration-500",
                activeSlide === 0
                  ? "text-[#14171F] font-semibold"
                  : "text-[#5E6573]/75 font-normal"
              )}
            >
              Students track attendance vitals and join virtual queues.
            </span>{" "}
            <span
              className={cn(
                "transition-colors duration-500",
                activeSlide === 1
                  ? "text-[#14171F] font-semibold"
                  : "text-[#5E6573]/75 font-normal"
              )}
            >
              Lecturers launch expiring check-in codes and inspect honest feedback.
            </span>{" "}
            <span
              className={cn(
                "transition-colors duration-500",
                activeSlide === 2
                  ? "text-[#14171F] font-semibold"
                  : "text-[#5E6573]/75 font-normal"
              )}
            >
              Administrators oversee department performance, course catalogs, and compliance audit logs.
            </span>
          </p>

          {/* Two Stat Counters with Thin Divider */}
          <div className="mt-8 pt-8 border-t border-[#E3E7EE] w-full flex items-center gap-10 sm:gap-14">
            <div>
              <div className="font-semibold text-4xl sm:text-5xl text-[#14171F] tracking-tight tabular-nums">
                3
              </div>
              <div className="text-xs sm:text-sm text-[#5E6573] font-medium mt-1">
                roles, one campus
              </div>
            </div>
            <div className="w-px h-12 bg-[#E3E7EE] shrink-0" />
            <div>
              <div className="font-semibold text-4xl sm:text-5xl text-[#14171F] tracking-tight tabular-nums">
                5
              </div>
              <div className="text-xs sm:text-sm text-[#5E6573] font-medium mt-1">
                dimensions of honest feedback
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
