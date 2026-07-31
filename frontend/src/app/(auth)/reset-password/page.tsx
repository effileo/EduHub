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

        {message && (
          <div className="mb-5 p-4 rounded-xl bg-[#E8F5F1] border border-[#12806B]/20 text-[#0E4F45] text-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-[#12806B] mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="mb-5 p-4 rounded-xl bg-[#FDF0EC] border border-[#EB5E28]/20 text-[#EB5E28] text-sm">
            {error}
          </div>
        )}

        {!isUpdateMode ? (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#636A7E] mb-1.5">
                Email Address
              </label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu"
                className="w-full h-11 rounded-xl"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#0E4F45] hover:bg-[#12806B] text-white font-medium rounded-xl flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Reset Instructions'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#636A7E] mb-1.5">
                New Password
              </label>
              <Input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 rounded-xl"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#0E4F45] hover:bg-[#12806B] text-white font-medium rounded-xl flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
            </Button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-[#E3E7EE] flex justify-between items-center text-xs text-[#636A7E]">
          <button
            type="button"
            onClick={() => setIsUpdateMode(!isUpdateMode)}
            className="hover:underline text-[#12806B]"
          >
            {isUpdateMode ? 'Need to request reset email?' : 'Already have reset token?'}
          </button>
          <Link href="/login" className="hover:underline text-[#0E4F45]">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
