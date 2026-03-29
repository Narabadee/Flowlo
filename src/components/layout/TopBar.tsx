"use client"

import React from "react"
import { Search, ChevronRight, User, LogIn } from "lucide-react"
import { NotificationBell } from "@/components/ui/NotificationBell"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { Settings, LogOut } from "lucide-react"

const routeLabels: Record<string, string> = {
  workspaces: "Workspaces",
  projects: "Projects",
  members: "Members",
  settings: "Settings",
  notifications: "Notifications",
  profile: "Profile",
  security: "Security",
  appearance: "Appearance",
  demo: "Demo Board",
}

export function TopBar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [showUserMenu, setShowUserMenu] = useState(false)

  const segments = pathname.split('/').filter(Boolean)

  const toggleSearch = () => {
    window.dispatchEvent(new CustomEvent('flowlo-open-search'))
  }

  const getLabel = (seg: string) => routeLabels[seg] || (seg.length > 18 ? seg.slice(0, 12) + "…" : seg)

  const userName = session?.user?.name || "User"
  const userEmail = session?.user?.email || ""
  const userImage = session?.user?.image

  const initials = userName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <header
      className="fixed top-4 left-72 right-4 h-16 flex items-center justify-between px-6 z-40 liquid-glass border border-white/10 group"
      style={{ borderRadius: 'var(--radius)' }}
    >
      {/* Animated Border Sweep */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{
            x: ["-100%", "200%"],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-y-0 w-1/3 bg-linear-to-r from-transparent via-white/5 to-transparent skew-x-12"
        />
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-white/20 text-[10px] font-black uppercase tracking-[0.2em] relative z-10">
        <Link href="/" className="hover:text-white transition-colors">Flowlo</Link>
        {segments.map((seg, idx) => (
          <React.Fragment key={`${seg}-${idx}`}>
            <ChevronRight className="w-3 h-3" />
            <span className={idx === segments.length - 1 ? "text-white/60 font-black tracking-[0.3em]" : "hover:text-white/40 transition-colors"}>
              {getLabel(seg)}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 relative z-10">
        {/* Search */}
        <button
          onClick={toggleSearch}
          className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-white/30 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all group/search"
        >
          <Search className="w-4 h-4 group-hover/search:scale-110 group-hover/search:text-blue-400 transition-all" />
          <span className="text-xs font-bold tracking-tight">Quick Search</span>
          <div className="flex items-center gap-1 ml-4 px-1.5 py-0.5 rounded-md bg-white/5 border border-white/5 text-[9px] font-black opacity-50">
             <span>⌘</span><span>K</span>
          </div>
        </button>

        <div className="h-6 w-px bg-white/10" />

        <NotificationBell />

        {/* User Avatar / Menu */}
        <div className="relative">
          {session ? (
            <button
              type="button"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 pl-1.5 pr-3 py-1.5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all group/user"
            >
              <div className="w-8 h-8 rounded-xl overflow-hidden bg-linear-to-br from-blue-600 to-indigo-600 border border-white/20 flex items-center justify-center text-white text-[10px] font-black group-hover/user:scale-110 group-hover/search:rotate-3 transition-all shrink-0 shadow-lg shadow-blue-500/20">
                {userImage ? (
                  <Image src={userImage} alt={userName} width={32} height={32} className="w-full h-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <div className="sm:flex flex-col text-left hidden">
                <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none group-hover/user:text-blue-400 transition-colors">{userName}</span>
                <span className="text-[9px] text-white/20 font-medium truncate max-w-[90px] mt-0.5">{userEmail}</span>
              </div>
            </button>
          ) : (
            <Link href="/auth/signin" className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20 active:scale-95">
              <LogIn className="w-4 h-4" />
              Sign In
            </Link>
          )}

          {/* Dropdown */}
          <AnimatePresence>
            {showUserMenu && session && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40"
                  onClick={() => setShowUserMenu(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -8 }}
                  className="absolute right-0 top-12 w-56 glass-premium z-50 overflow-hidden"
                  style={{ borderRadius: "16px" }}
                >
                  <div className="p-4 border-b border-white/10">
                    <p className="text-sm font-bold text-white">{userName}</p>
                    <p className="text-xs text-white/30 mt-0.5 truncate">{userEmail}</p>
                  </div>
                  <div className="p-2">
                    <Link
                      href="/settings"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                    <button
                      onClick={() => { signOut({ callbackUrl: "/auth/signin" }); setShowUserMenu(false) }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
