"use client";

import React, { useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { Users, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FacultyItem {
  id: string;
  name: string;
  dept?: string;
  online: boolean;
  queue: number;
}

export default function OfficeHoursWidget({ 
  faculty, 
  initialQueue 
}: { 
  faculty: FacultyItem[];
  initialQueue?: { lecturerId: string; position: number } | null;
}) {
  const [joined, setJoined] = useState<string | null>(initialQueue ? initialQueue.lecturerId : null);
  const [position, setPosition] = useState<number>(initialQueue ? initialQueue.position : 1);

  const handleJoin = async (f: FacultyItem) => {
    try {
      setJoined(f.id);
      setPosition(f.queue + 1);
      await fetch('/api/office-hours', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lecturerId: f.id, topic: 'Course Consultation' })
      });
    } catch {
      // optimistic update
    }
  };

  return (
    <Card className="border-[#E3E7EE] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-[#E3E7EE] mb-5">
          <div>
            <h2 className="text-xl font-bold font-[var(--font-heading)] text-[#14171F] tracking-tight">
              Virtual Office Hours
            </h2>
            <p className="text-xs text-[#5E6573] font-medium mt-0.5">
              Connect directly with faculty mentors
            </p>
          </div>
          <div className="w-9 h-9 rounded-[10px] bg-[#E3F2EF] text-[#12806B] flex items-center justify-center">
            <Clock size={18} />
          </div>
        </div>

        <div className="space-y-2.5">
          {faculty.length === 0 ? (
            <div className="py-8 text-center text-xs font-semibold text-[#5E6573]">
              No office hours currently scheduled.
            </div>
          ) : (
            faculty.map((f) => {
              const isJoined = joined === f.id;
              const initials = f.name.split(" ")[1]?.[0] || f.name[0];
              return (
                <div 
                  key={f.id} 
                  className={cn(
                    "flex items-center gap-3.5 rounded-[14px] p-3.5 border transition-all duration-200",
                    isJoined
                      ? "bg-[#E3F2EF]/60 border-[#12806B]/30 shadow-xs"
                      : "bg-[#F5F6FA] hover:bg-[#E3F2EF]/40 border-[#E3E7EE] hover:border-[#12806B]/25"
                  )}
                >
                  <div className="relative shrink-0">
                    <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-tr from-[#12806B] to-[#1A8F7A] font-bold text-white text-xs shadow-xs">
                      {initials}
                    </div>
                    <span 
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white",
                        f.online ? "bg-emerald-500" : "bg-slate-300"
                      )} 
                      aria-label={f.online ? "Online" : "Offline"}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[#14171F] text-sm truncate">{f.name}</div>
                    <div className="text-xs text-[#5E6573] mt-0.5 flex items-center gap-1.5">
                      <span>{f.dept || "Academic Mentor"}</span>
                      <span>·</span>
                      <span className={f.online ? "text-[#12806B] font-semibold" : "text-[#5E6573]"}>
                        {f.online ? `${f.queue} in queue` : "Offline"}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isJoined ? (
                      <span className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#12806B] border border-[#12806B]/30 tabular-nums shadow-xs">
                        #{position} in line
                      </span>
                    ) : (
                      <Button 
                        variant="secondary"
                        size="sm"
                        disabled={!f.online || !!joined} 
                        onClick={() => handleJoin(f)} 
                        className="rounded-[8px] h-9 text-xs font-bold"
                      >
                        Join queue
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </Card>
  );
}
