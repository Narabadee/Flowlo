"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { User, Mail, Camera, Save, ShieldCheck } from "lucide-react"
import { motion } from "framer-motion"
import Image from "next/image"

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const [name, setName] = useState(session?.user?.name || "")
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Simulate API update
    await new Promise(r => setTimeout(r, 1000))
    setSaved(true)
    setLoading(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <div className="max-w-2xl mx-auto py-12 px-6 space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Profile Settings</h1>
        <p className="text-white/40 mt-1">Manage your public identity and personal info.</p>
      </div>

      <div className="glass-premium p-8 space-y-8">
        {/* Avatar Section */}
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-3xl bg-blue-600/20 border-2 border-dashed border-blue-500/30 flex items-center justify-center text-2xl font-black text-blue-400 group-hover:border-blue-500 transition-all overflow-hidden">
               {session?.user?.image ? (
                   <Image src={session.user.image} alt="Avatar" width={96} height={96} className="w-full h-full object-cover" />
               ) : (
                   initials
               )}
            </div>
            <button className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/40 hover:scale-110 active:scale-95 transition-all">
                <Camera className="w-4 h-4" />
            </button>
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Your Avatar</h3>
            <p className="text-sm text-white/30">Click the camera to upload a new photo.</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                <User className="w-3 h-3" /> Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/20 outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all"
                placeholder="John Doe"
              />
            </div>

            <div className="space-y-2 opacity-50">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                <Mail className="w-3 h-3" /> Email Address
              </label>
              <div className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/50 cursor-not-allowed">
                {session?.user?.email || "No email linked"}
              </div>
              <p className="text-[10px] text-white/20">Email is managed by your auth provider.</p>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between">
            <button
               type="submit"
               disabled={loading || name === session?.user?.name}
               className="flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-sm font-bold text-white transition-all shadow-lg shadow-blue-500/20"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Save Changes"}
            </button>

            {saved && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                    <ShieldCheck className="w-4 h-4" /> Profile Updated
                </motion.div>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
