"use client"

import { useState } from "react"
import { Shield, Lock, Smartphone, LogOut, ChevronRight, Activity } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export default function SecurityPage() {
  const [mfaEnabled, setMfaEnabled] = useState(false)

  return (
    <div className="max-w-2xl mx-auto py-12 px-6 space-y-10 font-sans" style={{ color: "white" }}>
      <div className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight text-white">Security Settings</h1>
        <p className="text-white/40 mt-1">Manage your password, login methods, and active sessions.</p>
      </div>

      {/* Password Change Section */}
      <div className="glass-premium p-8 space-y-8">
        <div className="flex items-start gap-5">
           <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
               <Lock className="w-6 h-6" />
           </div>
           <div className="flex-1">
               <h3 className="text-lg font-bold">Change Password</h3>
               <p className="text-sm text-white/40 mb-6">Regularly update your password for better protection.</p>
               <form className="space-y-5">
                   <div className="grid grid-cols-1 gap-4">
                       <input 
                           type="password" 
                           placeholder="Current Password" 
                           className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                       />
                       <input 
                           type="password" 
                           placeholder="New Password" 
                           className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                       />
                       <input 
                           type="password" 
                           placeholder="Confirm New Password" 
                           className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                       />
                   </div>
                   <button className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20 transition-all">
                       Update Password
                   </button>
               </form>
           </div>
        </div>
      </div>

      {/* Two-Factor Section */}
      <div className="glass-premium p-8 space-y-8">
        <div className="flex items-center justify-between">
           <div className="flex items-start gap-5">
               <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                   <Smartphone className="w-6 h-6" />
               </div>
               <div>
                   <h3 className="text-lg font-bold">Two-Factor Auth</h3>
                   <p className="text-sm text-white/40">Secure your account with an extra layer of verification.</p>
               </div>
           </div>
           <button 
                onClick={() => setMfaEnabled(!mfaEnabled)}
                className={`relative w-12 h-6 rounded-full transition-all duration-300 ${mfaEnabled ? 'bg-emerald-500' : 'bg-white/10 border border-white/10'}`}
           >
               <motion.div 
                    animate={{ x: mfaEnabled ? 26 : 2 }}
                    className="absolute top-1 left-0 w-4 h-4 rounded-full bg-white shadow-sm"
               />
           </button>
        </div>
      </div>

      {/* Sessions Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            Active Sessions
        </h2>
        <div className="glass-premium overflow-hidden border border-white/10 divide-y divide-white/5">
            {[1, 2].map((i) => (
                <div key={i} className="p-4 flex items-center justify-between group hover:bg-white/2 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/20 border border-white/10">
                            <Smartphone className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold">{i === 1 ? "iPhone 15 Pro • Bangkok, TH" : "MacBook Pro • Bangkok, TH"}</p>
                            <p className="text-[10px] text-white/20 uppercase tracking-widest">{i === 1 ? "Active Now" : "Last Seen: 2h ago"}</p>
                        </div>
                    </div>
                    <button className="p-2 rounded-lg opacity-0 group-hover:opacity-100 text-rose-400 hover:bg-rose-500/10 transition-all">
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            ))}
        </div>
      </div>
    </div>
  )
}
