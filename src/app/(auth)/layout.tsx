export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative">
      <div className="w-full max-w-[440px] relative z-10 fu fu-1">
        <div className="glass-deep overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  )
}

