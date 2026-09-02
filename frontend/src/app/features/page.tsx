import { GraduationCap, Presentation, ShieldCheck, ArrowRight } from "lucide-react";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import { Button, Card, SectionHeading } from "@/components/ui";

const roles = [
  { 
    icon: GraduationCap, 
    role: "Student", 
    path: "/login?role=student",
    items: [
      "Command Center with GPA & attendance vitals", 
      "Code & QR lab check-in with risk banner", 
      "Virtual office hours queue", 
      "Assignment & deadline tracker", 
      "Study pods & peer review", 
      "Anonymous course evaluations"
    ] 
  },
  { 
    icon: Presentation, 
    role: "Lecturer", 
    path: "/login?role=lecturer",
    items: [
      "Launch sessions with expiring 4-digit codes", 
      "Live attendance roster", 
      "Office hours queue control", 
      "Grade & performance evaluation", 
      "Course content management", 
      "Candid anonymous feedback insights"
    ] 
  },
  { 
    icon: ShieldCheck, 
    role: "Administrator", 
    path: "/login?role=admin",
    items: [
      "User account management", 
      "Department structures", 
      "Course catalog", 
      "Compliance audit logs", 
      "Institution-wide analytics", 
      "Role & permission control"
    ] 
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#14171F]">
      <SiteNav />
