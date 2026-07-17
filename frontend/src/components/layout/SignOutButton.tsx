"use client";

import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton({ 
  className,
  showLabel = false 
}: { 
  className?: string;
  showLabel?: boolean;
}) {
  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      
      // Clear client-accessible cookies to ensure immediate middleware pickup
      if (typeof document !== "undefined") {
        document.cookie.split(";").forEach((c) => {
          document.cookie = c
            .replace(/^ +/, "")
            .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
        });
      }
    } catch (e) {
      console.error("Sign out error:", e);
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <button
      onClick={handleSignOut}
      title="Sign out of account"
      className={className || "p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"}
    >
      <LogOut size={16} />
      {showLabel && <span className="text-xs font-bold">Sign Out</span>}
    </button>
  );
}
