import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, QrCode, Users, TrendingUp, CalendarCheck, CheckCircle2 } from "lucide-react";
import { SiteNav } from "@/components/SiteNav";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Student Command Center — ARCH EduHub" },
      { name: "description", content: "Your GPA, attendance, office hours queue and deadlines at a glance." },
      { property: "og:title", content: "Student Command Center — ARCH EduHub" },
      { property: "og:description", content: "Your GPA, attendance, office hours queue and deadlines at a glance." },
    ],
  }),
  component: Dashboard,
});

const courses = [
  { name: "Data Structures", pct: 92 },
  { name: "Linear Algebra", pct: 81 },
  { name: "Operating Systems", pct: 68 },
  { name: "Technical Writing", pct: 88 },
];
const faculty = [
  { name: "Dr. Selam Tesfaye", dept: "Computer Science", online: true, queue: 1 },
  { name: "Prof. Daniel Mekonnen", dept: "Mathematics", online: true, queue: 3 },
  { name: "Dr. Hana Girma", dept: "Systems", online: false, queue: 0 },
];
const deadlines = [
  { title: "OS Lab 4 — Scheduling", course: "Operating Systems", due: "Tomorrow", urgent: true },
  { title: "Problem Set 6", course: "Linear Algebra", due: "Oct 23" },
  { title: "Research Proposal Draft", course: "Technical Writing", due: "Oct 27" },
];

function Dashboard() {
  const [code, setCode] = useState("");
  const [checked, setChecked] = useState(false);
  const [joined, setJoined] = useState<string | null>(null);
  const risk = courses.filter((c) => c.pct < 75);

  return (
    <div className="min-h-screen bg-wash">
      <SiteNav />
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-32">
        <p className="text-sm font-semibold text-primary">Monday, Oct 19</p>
        <h1 className="mt-1 text-4xl font-extrabold md:text-5xl">Good morning, <span className="text-gradient">Fita.</span></h1>

        {risk.map((c) => (
          <div key={c.name} className="mt-6 flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-destructive">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span><b>{c.name}</b> attendance is at {c.pct}% — below the mandatory 75% threshold.</span>
          </div>
        ))}

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <Vital icon={TrendingUp} value="3.72" label="Current GPA" />
          <Vital icon={CalendarCheck} value="82%" label="Overall attendance" />
          <Vital icon={Users} value="3" label="Active study pods" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="rounded-3xl bg-card p-7 shadow-soft">
            <h2 className="text-xl font-bold">Lab Check-in</h2>
            <p className="mt-1 text-sm text-muted-foreground">Enter the 4-digit code shown in class.</p>
            {checked ? (
              <div className="mt-6 flex items-center gap-3 rounded-2xl bg-success/15 p-4 text-sm font-semibold text-success"><CheckCircle2 /> Checked in to OS Lab</div>
            ) : (
              <>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="• • • •"
                  className="mt-6 w-full rounded-2xl border bg-muted px-4 py-4 text-center font-display text-3xl tracking-[0.6em] outline-none focus:ring-2 focus:ring-ring"
                />
                <div className="mt-4 flex gap-3">
                  <button disabled={code.length !== 4} onClick={() => setChecked(true)} className="flex-1 rounded-full bg-gradient-primary py-3 text-sm font-semibold text-primary-foreground shadow-glow disabled:opacity-50">Check in</button>
                  <button className="grid w-12 place-items-center rounded-full bg-accent text-primary" aria-label="Scan QR"><QrCode className="h-5 w-5" /></button>
                </div>
              </>
            )}
          </section>

          <section className="rounded-3xl bg-card p-7 shadow-soft lg:col-span-2">
            <h2 className="text-xl font-bold">Attendance by Course</h2>
            <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
              {courses.map((c) => <Gauge key={c.name} {...c} />)}
            </div>
          </section>

          <section className="rounded-3xl bg-card p-7 shadow-soft lg:col-span-2">
            <h2 className="text-xl font-bold">Virtual Office Hours</h2>
            <div className="mt-5 space-y-3">
              {faculty.map((f) => (
                <div key={f.name} className="flex items-center gap-4 rounded-2xl bg-muted p-4">
                  <div className="relative grid h-11 w-11 place-items-center rounded-full bg-gradient-primary font-bold text-primary-foreground">
                    {f.name.split(" ")[1]?.[0]}
                    <span className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card ${f.online ? "bg-success" : "bg-muted-foreground"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">{f.name}</div>
                    <div className="text-xs text-muted-foreground">{f.dept} · {f.online ? `${f.queue} in queue` : "Offline"}</div>
                  </div>
                  {joined === f.name ? (
                    <span className="rounded-full bg-accent px-4 py-2 text-sm font-bold text-primary">#{f.queue + 1} in line</span>
                  ) : (
                    <button disabled={!f.online || !!joined} onClick={() => setJoined(f.name)} className="rounded-full bg-card px-4 py-2 text-sm font-semibold text-primary shadow-soft disabled:opacity-40">Join queue</button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-card p-7 shadow-soft">
            <h2 className="text-xl font-bold">Upcoming Deadlines</h2>
            <ul className="mt-5 space-y-4">
              {deadlines.map((d) => (
                <li key={d.title} className="border-l-2 border-primary pl-4">
                  <div className="font-semibold">{d.title}</div>
                  <div className="text-xs text-muted-foreground">{d.course} · <span className={d.urgent ? "font-semibold text-destructive" : ""}>{d.due}</span></div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}

function Vital({ icon: Icon, value, label }: { icon: typeof Users; value: string; label: string }) {
  return (
    <div className="flex items-center gap-5 rounded-3xl bg-card p-6 shadow-soft">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-primary"><Icon /></div>
      <div>
        <div className="font-display text-3xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

function Gauge({ name, pct }: { name: string; pct: number }) {
  const r = 34, c = 2 * Math.PI * r;
  const low = pct < 75;
  return (
    <div className="flex flex-col items-center text-center">
      <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
        <circle cx="40" cy="40" r={r} className="fill-none stroke-muted" strokeWidth="8" />
        <circle cx="40" cy="40" r={r} className={`fill-none ${low ? "stroke-destructive" : "stroke-primary"}`} strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      </svg>
      <div className={`-mt-16 mb-8 font-display text-lg font-bold ${low ? "text-destructive" : ""}`}>{pct}%</div>
      <div className="text-xs text-muted-foreground">{name}</div>
    </div>
  );
}
