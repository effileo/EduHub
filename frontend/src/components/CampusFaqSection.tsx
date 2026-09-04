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
                  </span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                    isOpen ? "bg-[#E3F2EF] text-[#12806B] rotate-180" : "bg-[#F5F6FA] text-[#5E6573]"
                  }`}>
                    <ChevronDown size={18} />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-sm sm:text-base text-[#5E6573] leading-relaxed border-t border-[#F5F6FA]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Institutional Inquiries & Support Card (5 cols on lg) */}
        <div className="lg:col-span-5">
          <Card className="p-7 sm:p-8 bg-white border border-[#E3E7EE] shadow-[0_12px_32px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-11 h-11 rounded-[12px] bg-[#E3F2EF] text-[#12806B] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E3F2EF] text-[#12806B] font-semibold text-[11px] uppercase tracking-wider mb-1">
                  Institutional Rollout
                </span>
                <h3 className="font-semibold text-xl text-[#14171F]">
                  Deploying on your campus?
                </h3>
              </div>
            </div>

            <p className="text-sm text-[#5E6573] leading-relaxed mb-6">
              Our academic engineering team assists universities with student information system (SIS) integration, roster imports, and faculty onboarding.
            </p>

            <div className="space-y-3.5 mb-7 text-xs sm:text-sm text-[#5E6573]">
              <div className="flex items-center gap-3 p-3 rounded-[10px] bg-[#F5F6FA] border border-[#E3E7EE]">
                <Mail className="w-4 h-4 text-[#12806B] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium text-[#5E6573]">Direct Academic Dispatch</p>
                  <a 
                    href="mailto:support@qelem.edu.et" 
                    className="font-semibold text-[#14171F] hover:text-[#12806B] transition-colors truncate block"
                  >
                    support@qelem.edu.et
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-[10px] bg-[#F5F6FA] border border-[#E3E7EE]">
                <Clock className="w-4 h-4 text-[#12806B] shrink-0" />
                <div>
                  <p className="text-[11px] font-medium text-[#5E6573]">Support Availability</p>
                  <p className="font-semibold text-[#14171F]">Monday to Friday · 8:00 AM to 6:00 PM EAT</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-[10px] bg-[#F5F6FA] border border-[#E3E7EE]">
                <MapPin className="w-4 h-4 text-[#12806B] shrink-0" />
                <div>
                  <p className="text-[11px] font-medium text-[#5E6573]">Engineering Headquarters</p>
                  <p className="font-semibold text-[#14171F]">Addis Ababa, Ethiopia</p>
                </div>
              </div>
            </div>

            <Button
              href="mailto:support@qelem.edu.et?subject=Qelem%20Campus%20Inquiry"
              variant="primary"
              size="md"
              fullWidth
              iconRight={<Send size={15} />}
            >
              Contact academic team
            </Button>
          </Card>
        </div>
      </div>
    </section>
  );
}

