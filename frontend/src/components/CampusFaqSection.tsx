"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ChevronDown, 
  Mail, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  Send,
  HelpCircle,
  Building2,
  Sparkles
} from "lucide-react";
import { SectionHeading, Card, Button } from "@/components/ui";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: "How does the four-digit attendance code prevent proxy sign-ins?",
    answer: "Every lecture generates an ephemeral four-digit numeric code that expires rapidly. The code rotates dynamically and can be locked instantly by the lecturer once class begins, ensuring only students physically present in the hall can record attendance.",
  },
  {
    question: "Is student feedback and course evaluation genuinely anonymous?",
    answer: "Yes. Course evaluations and feedback submissions are cryptographically decoupled from student accounts prior to storage. Lecturers and department heads only see aggregated ratings and anonymized comments, protecting honest student input.",
  },
  {
    question: "How does the virtual office hours queue work during peak weeks?",
    answer: "Students can join the lecturer's queue from anywhere across campus. Qelem provides live queue position tracking and notifies students when their consultation is approaching, eliminating crowded hallway waiting lines.",
  },
  {
    question: "Can department heads and deans export attendance audits?",
    answer: "Yes. Academic administrators have institutional oversight with instant CSV and audit report exports formatted for faculty senate reviews, semester compliance, and accreditation standards.",
  },
  {
    question: "How does the early warning threshold help students stay on track?",
    answer: "Qelem continuously tracks course attendance against the university's 75% exam qualification requirement. Students receive proactive visual alerts weeks in advance if they risk falling below the threshold.",
  },
];

export default function CampusFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="contact" className="py-24 max-w-[1200px] mx-auto px-6">
      <SectionHeading
        badge="Campus Knowledge Base"
        title="Everything you need to know."
        subtitle="Answers to common questions about attendance verification, student privacy, and institutional rollout."
        align="center"
      />

      <div className="mt-14 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: FAQ Accordion (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className={`rounded-[16px] border transition-all duration-200 overflow-hidden bg-white ${
                  isOpen 
                    ? "border-[#12806B]/40 shadow-[0_8px_24px_rgba(18,128,107,0.06)]" 
                    : "border-[#E3E7EE] hover:border-[#12806B]/25"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(idx)}
                  aria-expanded={isOpen}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                >
                  <span className={`text-base sm:text-lg font-semibold transition-colors duration-150 ${
                    isOpen ? "text-[#12806B]" : "text-[#14171F]"
                  }`}>
                    {faq.question}
