import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export default function SiteFooter() {
  return (
    <footer className="bg-white border-t border-[#E3E7EE] text-[#14171F]">
      <div className="max-w-[1200px] mx-auto px-6 pt-16 pb-12">
        {/* Top Grid: 4 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12">
          
          {/* Column 1: Brand & Status (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-5">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-[8px] bg-gradient-to-tr from-[#12806B] to-[#1A8F7A] flex items-center justify-center text-white text-xs font-semibold shadow-md shadow-[#12806B]/20 group-hover:scale-105 transition-transform">
                <span>Q</span>
              </div>
              <span className="text-xl font-semibold tracking-normal text-[#12806B]">
                {APP_NAME}
              </span>
            </Link>

            <p className="text-sm text-[#5E6573] max-w-sm leading-relaxed">
              The unified campus operating system for real-time attendance, virtual office hours queues, and student collaboration.
            </p>

            {/* Live Operational Status Badge */}
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#E3F2EF] border border-[#12806B]/20 text-[#12806B] text-xs font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#12806B] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#12806B]" />
              </span>
              <span>All campus systems operational</span>
            </div>

            <p className="text-xs text-[#5E6573]">
              Addis Ababa, Ethiopia · Built for higher education
            </p>
          </div>

          {/* Column 2: Portals (2 or 3 cols on lg) */}
          <div className="lg:col-span-2 space-y-3.5">
            <p className="text-xs font-semibold text-[#14171F] uppercase tracking-wider">
              Portals
            </p>
            <ul className="space-y-2.5 text-sm text-[#5E6573]">
              <li>
                <Link href="/student" className="hover:text-[#12806B] transition-colors">
                  Student Hub
                </Link>
              </li>
              <li>
                <Link href="/lecturer" className="hover:text-[#12806B] transition-colors">
                  Lecturer Portal
                </Link>
              </li>
              <li>
                <Link href="/overview" className="hover:text-[#12806B] transition-colors">
                  Admin Console
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#12806B] transition-colors">
                  Campus Sign In
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-[#12806B] transition-colors">
                  Create Student Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Capabilities (2 or 3 cols on lg) */}
          <div className="lg:col-span-3 space-y-3.5">
            <p className="text-xs font-semibold text-[#14171F] uppercase tracking-wider">
              Capabilities
            </p>
            <ul className="space-y-2.5 text-sm text-[#5E6573]">
              <li>
                <Link href="/features" className="hover:text-[#12806B] transition-colors">
                  Four-Digit Smart Check-In
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-[#12806B] transition-colors">
                  Virtual Office Hours Queue
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-[#12806B] transition-colors">
                  Collaborative Study Pods
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-[#12806B] transition-colors">
                  Anonymous Course Evaluations
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-[#12806B] transition-colors">
                  75% Attendance Risk Warnings
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Institutional & Trust (2 cols on lg) */}
          <div className="lg:col-span-2 space-y-3.5">
            <p className="text-xs font-semibold text-[#14171F] uppercase tracking-wider">
              Institutional
            </p>
            <ul className="space-y-2.5 text-sm text-[#5E6573]">
              <li>
                <Link href="/features" className="hover:text-[#12806B] transition-colors">
                  Platform Architecture
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-[#12806B] transition-colors">
                  Role-Based Security
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-[#12806B] transition-colors">
                  Student Privacy Standards
                </Link>
              </li>
              <li>
                <Link href="/features" className="hover:text-[#12806B] transition-colors">
                  Departmental Audit Logs
                </Link>
              </li>
              <li>
                <a 
                  href="mailto:support@qelem.edu.et" 
                  className="inline-flex items-center gap-1 hover:text-[#12806B] transition-colors"
                >
                  <span>Support Inquiries</span>
                  <ArrowUpRight size={13} />
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Sub-Footer: Legal & Copyright Bar */}
        <div className="pt-8 border-t border-[#E3E7EE] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5E6573]">
          <p>© 2026 {APP_NAME}. Built in Addis Ababa, for every campus.</p>
          <div className="flex flex-wrap items-center gap-5">
            <span className="hover:text-[#14171F] cursor-pointer transition-colors">
              Privacy Policy
            </span>
            <span className="hover:text-[#14171F] cursor-pointer transition-colors">
              Terms of Service
            </span>
            <span className="hover:text-[#14171F] cursor-pointer transition-colors">
              Security Standards
            </span>
            <span className="hover:text-[#14171F] cursor-pointer transition-colors">
              WCAG AA Compliant
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

