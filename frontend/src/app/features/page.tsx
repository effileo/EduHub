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
      <div className="mx-auto max-w-[1200px] px-6 pb-24 pt-40">
        <SectionHeading
          badge="Product Architecture"
          title="Built for Every Role."
          subtitle="Three dedicated dashboards, each equipped with its own specialized workflow and security privileges."
          align="center"
        />

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {roles.map((r) => (
            <Card 
              key={r.role} 
              className="p-8 flex flex-col justify-between"
            >
              <div>
                <div className="w-13 h-13 rounded-[16px] bg-[#E3F2EF] text-[#12806B] flex items-center justify-center mb-6">
                  <r.icon className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-semibold text-[#14171F]">
                  {r.role}
                </h2>
                <ul className="mt-6 space-y-3.5 text-sm text-[#5E6573]">
                  {r.items.map((i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#12806B]" />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E3E7EE]">
                <Button
                  href={r.path}
                  variant="secondary"
                  size="sm"
                  fullWidth
                  iconRight={<ArrowRight size={15} />}
                >
                  Log In as {r.role}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
