"use client";

import React, { useState, useRef, useEffect } from 'react';
import { QrCode, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LabCheckinCard() {
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const code = digits.join('');
  const isComplete = code.length === 4;

  const handleDigitChange = (index: number, val: string) => {
    setErrorMessage(null);
    const cleaned = val.replace(/\D/g, '');
    if (!cleaned) {
      const newDigits = [...digits];
      newDigits[index] = '';
      setDigits(newDigits);
      return;
    }

    // If pasted multiple digits
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 4).split('');
      const newDigits = [...digits];
      chars.forEach((ch, i) => {
        if (index + i < 4) newDigits[index + i] = ch;
      });
      setDigits(newDigits);
      const nextIndex = Math.min(index + chars.length, 3);
      inputRefs[nextIndex].current?.focus();
      return;
    }

    // Single digit
    const newDigits = [...digits];
    newDigits[index] = cleaned[0];
    setDigits(newDigits);

    // Auto-advance to next box
    if (index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasteData) return;
    const chars = pasteData.split('');
    const newDigits = ['', '', '', ''];
    chars.forEach((ch, i) => {
      newDigits[i] = ch;
    });
    setDigits(newDigits);
    const targetIdx = Math.min(chars.length, 3);
    inputRefs[targetIdx].current?.focus();
  };

  const handleCheckin = async () => {
    if (code.length !== 4) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/lab-sessions/attend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setChecked(true);
        setMessage("Checked in successfully to lab session!");
      } else {
        setErrorMessage(data.error || data.message || "Invalid or expired session code");
      }
    } catch {
      setErrorMessage("Connection failed. Please check network and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className={cn(
        "relative overflow-hidden rounded-[24px] p-6 sm:p-7 text-white",
        "bg-gradient-to-br from-[#12806B] via-[#0F6B5B] to-[#0E4F45]",
        "border border-white/15 shadow-[0_16px_36px_rgba(18,128,107,0.22)]",
        "flex flex-col justify-between transition-all duration-200"
      )}
    >
      {/* Decorative ambient radial lighting */}
      <div 
        className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" 
        aria-hidden="true" 
      />
      <div 
        className="absolute -left-10 -bottom-10 w-36 h-36 rounded-full bg-black/20 blur-xl pointer-events-none" 
        aria-hidden="true" 
      />

      {/* Header */}
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className="text-xl font-bold font-[var(--font-heading)] text-white tracking-tight flex items-center gap-2">
            Lab Check-in
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/15 text-[#E3F2EF] border border-white/15">
            Primary Action
          </span>
        </div>
        <p className="text-xs sm:text-sm text-[#E3F2EF]/80 font-medium">
          Enter the 4-digit code shown in class.
        </p>
      </div>

      {/* Body: Digits or Success */}
      <div className="relative z-10 my-6">
        {checked ? (
          <div className="flex items-center gap-3 rounded-[14px] bg-white/15 border border-white/20 p-4 text-sm font-semibold text-white backdrop-blur-md">
            <CheckCircle2 className="h-6 w-6 text-emerald-300 shrink-0" />
            <span className="leading-snug">{message || "Checked in to active Lab Session"}</span>
          </div>
        ) : (
          <div className="flex justify-between items-center gap-2 sm:gap-3">
            {[0, 1, 2, 3].map((index) => (
              <input
                key={index}
                ref={inputRefs[index]}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digits[index]}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                placeholder="•"
                className={cn(
                  "w-12 h-14 sm:w-14 sm:h-16 rounded-[12px] text-center font-[var(--font-heading)] text-2xl sm:text-3xl font-extrabold text-white outline-none",
                  "bg-white/10 border border-white/25 shadow-inner transition-all duration-150",
                  "placeholder-white/30",
                  "focus:scale-105 focus:bg-white/25 focus:border-white focus:ring-4 focus:ring-white/20"
                )}
                aria-label={`Digit ${index + 1} of 4-digit lab session code`}
              />
            ))}
          </div>
        )}
        {errorMessage && !checked && (
          <p className="mt-2.5 text-xs font-bold text-rose-200 text-center animate-in fade-in">
            {errorMessage}
          </p>
        )}
      </div>

      {/* Actions */}
      {!checked && (
        <div className="relative z-10 flex gap-3 items-center">
          <button
            type="button"
            disabled={!isComplete || loading}
            onClick={handleCheckin}
            className={cn(
              "flex-1 h-12 rounded-[12px] text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 outline-none",
              "focus-visible:ring-2 focus-visible:ring-white",
              isComplete && !loading
                ? "bg-white text-[#0E4F45] hover:bg-[#E3F2EF] shadow-[0_10px_24px_rgba(0,0,0,0.18)] active:scale-[0.98] cursor-pointer"
                : "bg-white/15 text-white/40 cursor-not-allowed border border-white/10 shadow-none"
            )}
          >
            {loading && <Loader2 className="animate-spin h-4 w-4" />}
            <span>Check in</span>
          </button>

          <button
            type="button"
            onClick={() => alert("Point your camera at the session QR code on the lecture display.")}
            className="w-12 h-12 rounded-[12px] bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-xs active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Scan QR Code"
            title="Scan QR Code"
          >
            <QrCode className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
