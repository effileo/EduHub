import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap, Presentation, ShieldCheck } from "lucide-react";
import { SiteNav } from "@/components/SiteNav";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features by Role — ARCH EduHub" },
      { name: "description", content: "What students, lecturers and administrators get with ARCH." },
      { property: "og:title", content: "Features by Role — ARCH EduHub" },
      { property: "og:description", content: "What students, lecturers and administrators get with ARCH." },
    ],
  }),
  component: Features,
});

const roles = [
  { icon: GraduationCap, role: "Student", items: ["Command Center with GPA & attendance vitals", "Code & QR lab check-in with risk banner", "Virtual office hours queue", "Assignment & deadline tracker", "Study pods & peer review", "Anonymous course evaluations"] },
  { icon: Presentation, role: "Lecturer", items: ["Launch sessions with expiring 4-digit codes", "Live attendance roster", "Office hours queue control", "Grade & performance evaluation", "Course content management", "Candid anonymous feedback insights"] },
  { icon: ShieldCheck, role: "Administrator", items: ["User account management", "Department structures", "Course catalog", "Compliance audit logs", "Institution-wide analytics", "Role & permission control"] },
];

function Features() {
