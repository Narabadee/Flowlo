"use client"

import Link from "next/link"
import { Layers, Zap, Globe, ArrowRight } from "lucide-react"
import { signIn } from "next-auth/react"
import { useState } from "react"

export default function SignInPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)

  const handleGuestLogin = async () => {
    setLoading(true)
    await signIn("credentials", {
      email: "admin@flowlo.com",
      password: "password",
      callbackUrl: "/projects",
    })
  }

  const handleGoogleLogin = () => {
    signIn("google", { callbackUrl: "/projects" })
  }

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


          <form 
            onSubmit={(e) => {
              e.preventDefault()
              signIn("credentials", { email, callbackUrl: "/projects" })
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/70 ml-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                style={{ borderRadius: 'var(--radius)' }}
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
              style={{ borderRadius: 'var(--radius)' }}
            >
              Send Magic Link
            </button>
          </form>

          {/* Development Bypass Section */}
          <div className="pt-4 mt-2 border-t border-white/5">
             <button 
               onClick={handleGuestLogin}
               disabled={loading}
               className="w-full relative overflow-hidden group p-4 glass-premium border-blue-500/30 hover:border-blue-500/60 transition-all flex items-center justify-between"
               style={{ borderRadius: 'var(--radius)' }}
             >
                <div className="flex items-center gap-3 z-10">
                   <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                      <Zap className="w-4 h-4 fill-blue-400/20 animate-pulse" />
                   </div>
                   <div className="text-left">
                      <div className="text-[11px] font-black text-blue-400 uppercase tracking-widest leading-none mb-1">Dev Environment</div>
                      <div className="text-sm font-bold text-white">Sign in as Admin</div>
                   </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-white group-hover:translate-x-1 transition-all z-10" />
                
                {/* Micro-glow effect */}
                <div className="absolute inset-0 bg-linear-to-r from-blue-600/0 via-blue-600/5 to-blue-600/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
             </button>
          </div>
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
