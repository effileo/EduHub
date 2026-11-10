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
  return (
    <div className="min-h-screen bg-wash">
      <SiteNav />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-40">
        <h1 className="text-center text-5xl font-extrabold md:text-6xl">Built for <span className="text-gradient">Every Role.</span></h1>
        <p className="mx-auto mt-4 max-w-lg text-center text-muted-foreground">Three dedicated dashboards, each with its own toolkit.</p>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {roles.map((r) => (
            <div key={r.role} className="rounded-3xl bg-card p-8 shadow-soft">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow"><r.icon /></div>
              <h2 className="mt-6 text-2xl font-bold">{r.role}</h2>
              <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                {r.items.map((i) => (
                  <li key={i} className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
