import Link from "next/link"
import { Layers } from "lucide-react"

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center -ml-64 bg-[#0a0c10] relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px] animate-pulse" />

      <div className="w-full max-w-md space-y-8 glass-card p-10 relative z-10 animate-fade-in">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 accent-glow">
            <Layers className="text-white w-7 h-7" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white">Sign in to Flowlo</h2>
          <p className="text-white/50">Enter your details to access your workspace</p>
        </div>

        <div className="space-y-4">
          <button className="w-full flex items-center justify-center gap-3 py-3 glass-card hover:bg-white/10 transition-all font-medium text-white/90">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#0a0c10] px-2 text-white/30">Or continue with</span>
            </div>
          </div>

          <form className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/70 ml-1">Email</label>
              <input
                type="email"
                placeholder="name@example.com"
                className="w-full bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                style={{ borderRadius: 'var(--radius)' }}
              />
            </div>
            <button 
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
              style={{ borderRadius: 'var(--radius)' }}
            >
              Send Magic Link
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-white/30">
          Don&apos;t have an account?{" "}
          <Link href="#" className="text-blue-400 hover:text-blue-300 transition-colors">
            Create a workspace
          </Link>
        </p>
      </div>
    </div>
  )
}
