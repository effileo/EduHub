import { createFileRoute, Link } from "@tanstack/react-router";
import { QrCode, Clock, Users, ShieldCheck, MapPin, Mail, Phone, CalendarDays } from "lucide-react";
import { SiteNav } from "@/components/SiteNav";
import hero from "@/assets/hero.jpg";
import pod from "@/assets/pod.jpg";
import focus from "@/assets/focus.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ARCH EduHub — Campus life, in real time" },
      { name: "description", content: "Smart attendance, virtual office hours, study pods and anonymous feedback for modern universities." },
      { property: "og:title", content: "ARCH EduHub — Campus life, in real time" },
      { property: "og:description", content: "Smart attendance, virtual office hours, study pods and anonymous feedback." },
    ],
  }),
  component: Index,
});

const pillars = [
  { icon: QrCode, title: "Smart Attendance", text: "4-digit expiring codes and QR check-ins with a risk engine that warns before 75%." },
  { icon: Clock, title: "Office Hours Queue", text: "Join a live virtual queue, state your question, and wait comfortably until summoned." },
  { icon: Users, title: "Study Pods", text: "Discover classmates in the same courses and build peer accountability." },
  { icon: ShieldCheck, title: "Anonymous Feedback", text: "Evaluations decoupled from identity so faculty get candid insight." },
];

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNav />

      <section className="relative overflow-hidden">
        <img src={hero} alt="Students studying together" width={1600} height={1008} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/10" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 pb-24 pt-40 md:grid-cols-2">
          <div>
            <span className="rounded-full bg-card px-4 py-1.5 text-xs font-semibold text-primary shadow-soft">Academic Engagement Platform</span>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.02] md:text-7xl">
              Show Up.<br /><span className="text-gradient">Speak Up.</span><br />Level Up.
            </h1>
            <p className="mt-6 max-w-md text-muted-foreground">
              ARCH turns attendance, office hours and study groups into one real-time, proactive campus experience.
            </p>
            <div className="mt-8 flex gap-3">
              <Link to="/dashboard" className="rounded-full bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow">Get Started</Link>
              <Link to="/features" className="rounded-full bg-card px-6 py-3 text-sm font-semibold text-primary shadow-soft">Explore Features</Link>
            </div>
          </div>
          <div className="glass ml-auto flex w-fit gap-6 self-end rounded-3xl p-5 shadow-soft">
            <Stat value="98%" label="Check-in accuracy" />
            <div className="w-px bg-border" />
            <Stat value="−70%" label="Hallway wait time" />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-24 md:grid-cols-2">
        <img src={pod} alt="Study pod" loading="lazy" width={1024} height={1024} className="aspect-[4/3.4] w-full rounded-3xl object-cover shadow-soft" />
        <div>
          <p className="text-sm font-semibold text-primary">Built for three roles</p>
          <h2 className="mt-3 text-4xl font-bold md:text-5xl">One Campus.<br />Every Voice.</h2>
          <div className="mt-5 h-1 w-14 rounded-full bg-gradient-primary" />
          <p className="mt-6 text-muted-foreground">
            Students track vitals and join queues. Lecturers run sessions and read honest feedback. Administrators manage departments, catalogs and audit logs.
          </p>
          <div className="mt-8 flex gap-10">
            <Stat value="3" label="Dedicated dashboards" big />
            <Stat value="75%" label="Risk threshold alert" big />
          </div>
        </div>
      </section>

      <section className="bg-wash py-24">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h2 className="text-4xl font-bold md:text-5xl">Core Modules.</h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">Solving the real, daily friction points of campus life.</p>
          <div className="mt-12 grid gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p) => (
              <div key={p.title} className="rounded-3xl bg-card p-7 shadow-soft transition-transform hover:-translate-y-1">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary"><p.icon className="h-6 w-6" /></div>
                <h3 className="mt-5 text-xl font-bold">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <img src={focus} alt="Focused student" loading="lazy" width={1600} height={912} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-l from-background via-background/70 to-transparent" />
        <div className="relative mx-auto flex max-w-6xl justify-end px-6 py-32">
          <div className="max-w-md">
            <span className="rounded-full bg-card px-4 py-1.5 text-xs font-semibold text-primary">Early Warning System</span>
            <h2 className="mt-5 text-4xl font-bold md:text-5xl">Never Fall <span className="text-gradient">Behind</span> Again.</h2>
            <p className="mt-4 text-muted-foreground">Know your standing before it's too late — ARCH flags at-risk courses the moment attendance slips.</p>
            <Link to="/dashboard" className="mt-6 inline-block rounded-full bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow">Join ARCH</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-16 grid max-w-6xl gap-6 px-6 pb-20 md:grid-cols-2 relative">
        <div className="rounded-3xl bg-card p-8 shadow-soft">
          <div className="flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary"><MapPin /></div><h3 className="text-2xl font-bold">Get in Touch</h3></div>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-3"><MapPin className="h-4 w-4 text-primary" />21 Innovation Avenue, Campus District</li>
            <li className="flex gap-3"><Phone className="h-4 w-4 text-primary" />+1 800 456 8280</li>
            <li className="flex gap-3"><Mail className="h-4 w-4 text-primary" />hello@archeduhub.com</li>
          </ul>
        </div>
        <div className="rounded-3xl bg-card p-8 shadow-soft">
          <div className="flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary"><CalendarDays /></div><h3 className="text-2xl font-bold">Support Hours</h3></div>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-3"><Clock className="h-4 w-4 text-primary" />Monday – Friday · 7 AM – 9 PM</li>
            <li className="flex gap-3"><Clock className="h-4 w-4 text-primary" />Saturday · 9 AM – 5 PM</li>
            <li className="flex gap-3"><Clock className="h-4 w-4 text-primary" />Sunday · Online only</li>
          </ul>
        </div>
      </section>
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">© 2026 ARCH EduHub</footer>
    </div>
  );
}

function Stat({ value, label, big }: { value: string; label: string; big?: boolean }) {
  return (
    <div>
      <div className={`font-display font-bold text-foreground ${big ? "text-5xl" : "text-3xl"}`}>{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
