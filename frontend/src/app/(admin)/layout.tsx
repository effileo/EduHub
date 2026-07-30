import { getUserOrRedirect } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUserOrRedirect();

  if (user.dbUser?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen relative overflow-x-hidden font-sans bg-[#FAFAF9] text-[#1C1917]">
      <Sidebar
        role="ADMIN"
        user={user.dbUser}
      />

      <div className="flex flex-col min-h-screen lg:pl-[240px]">
        <Topbar user={user.dbUser} />
        <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-16">
          {children}
        </main>
      </div>
    </div>
  );
}
