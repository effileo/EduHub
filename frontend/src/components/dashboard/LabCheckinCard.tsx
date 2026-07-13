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
