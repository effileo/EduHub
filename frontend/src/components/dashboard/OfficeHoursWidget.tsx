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
