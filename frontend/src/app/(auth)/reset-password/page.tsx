"use client"

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Button, Input, Badge } from '@/components/ui'
import { KeyRound, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [isUpdateMode, setIsUpdateMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password?update=true`,
      })
      if (error) throw error
      setMessage('Password reset instructions sent. Please check your email inbox.')
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (error) throw error
      setMessage('Password updated successfully! You can now sign in with your new password.')
    } catch (err: any) {
      setError(err.message || 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#14171F] flex p-4 sm:p-6 lg:p-8 items-center justify-center">
      <div className="max-w-[480px] w-full bg-white rounded-[24px] border border-[#E3E7EE] shadow-[0_16px_40px_rgba(18,128,107,0.06)] p-8">
        <div className="flex items-center gap-2 mb-6">
          <Link href="/login" className="inline-flex items-center text-xs text-[#636A7E] hover:text-[#0E4F45]">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            Back to login
          </Link>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-[#E8F5F1] text-[#0E4F45] flex items-center justify-center mb-5">
          <KeyRound className="w-6 h-6" />
        </div>

        <h1 className="text-2xl font-semibold text-[#0E4F45] mb-2">
          {isUpdateMode ? 'Set New Password' : 'Reset Password'}
        </h1>
        <p className="text-sm text-[#636A7E] mb-6">
          {isUpdateMode 
            ? 'Enter your new secure password below to complete recovery.'
            : 'Enter your registered email address to receive password reset instructions.'}
        </p>

