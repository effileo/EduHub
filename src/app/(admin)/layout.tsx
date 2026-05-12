import { getUserOrRedirect } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { 
  LayoutDashboard, Users, Building2, ClipboardList, ShieldCheck, 
  Settings, Bell, LogOut, Search, User
} from 'lucide-react'
import Sidebar from '@/components/layout/Sidebar'
import Badge from '@/components/ui/Badge'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getUserOrRedirect()
  
  if (user.dbUser?.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  // We'll reimplement the sidebar specifically for admin to get that "Red" authoritative feel
  const navItems = [
    { label: 'Overview', href: '/admin/overview', icon: LayoutDashboard },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Departments', href: '/admin/departments', icon: Building2 },
    { label: 'Audit Log', href: '/admin/audit-log', icon: ClipboardList },
  ]

  return (
    <div className="flex h-screen bg-[#fcfcfd]">
      {/* Admin Sidebar */}
      <aside className="w-[280px] h-full flex flex-col shrink-0 border-r border-[rgba(239,100,100,0.15)] bg-white z-50">
        <div className="p-8 pb-4">
          <div className="flex items-center gap-3 mb-8">
             <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-rose-200">
                <ShieldCheck size={24} />
             </div>
             <div>
                <h1 className="text-[18px] font-[900] text-slate-900 leading-tight">Admin Console</h1>
                <Badge variant="soft" className="bg-rose-50 text-rose-600 border-rose-100 text-[9px] py-0 px-1.5 mt-0.5">INSTITUTIONAL</Badge>
             </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
               <Link 
                key={item.href} 
                href={item.href}
                className="group relative flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-300"
               >
                  {/* Custom active/hover state logic would normally go here with usePathname, 
                      but since this is a server layout, we'll use CSS to highlight or just let the page handle it.
                      For simplicity in this layout, we use group-hover styles. */}
                  <item.icon size={19} className="text-slate-400 group-hover:text-rose-600 group-hover:scale-110 transition-all" />
                  <span className="text-[14px] font-[700] text-slate-600 group-hover:text-slate-900">{item.label}</span>
                  
                  {/* Subtle red indicator for active (handled by CSS in actual use) */}
                  <div className="absolute left-0 top-2 bottom-2 w-1 bg-rose-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
               </Link>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-4">
           <div className="p-4 bg-rose-50/50 border border-rose-100 rounded-2xl">
              <p className="text-[10px] font-[800] text-rose-600 uppercase tracking-widest mb-1">System Health</p>
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[12px] font-[700] text-slate-700">All Systems Operational</span>
              </div>
           </div>

           <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-[800]">
                 {user.dbUser?.name?.[0] || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                 <p className="text-[13px] font-[800] text-slate-900 truncate">{user.dbUser?.name}</p>
                 <p className="text-[10px] font-[700] text-slate-400 uppercase tracking-widest truncate">Root Admin</p>
              </div>
              <button className="text-slate-400 hover:text-rose-600 transition-colors">
                 <LogOut size={16} />
              </button>
           </div>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
         {/* Top Bar */}
         <header className="h-[72px] bg-white border-b border-slate-100 px-8 flex items-center justify-between shrink-0">
            <div className="relative w-96 max-w-full">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
               <input 
                 type="text" 
                 placeholder="Search students, faculty, or system logs..." 
                 className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border-transparent rounded-xl text-[13px] font-medium focus:bg-white focus:border-rose-200 outline-none transition-all"
               />
            </div>
            
            <div className="flex items-center gap-4">
               <button className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl transition-all relative">
                  <Bell size={20} />
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
               </button>
               <button className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl transition-all">
                  <Settings size={20} />
               </button>
            </div>
         </header>

         {/* View Content */}
         <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="max-w-7xl mx-auto pb-12">
               {children}
            </div>
         </main>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.1); }
      `}</style>
    </div>
  )
}
