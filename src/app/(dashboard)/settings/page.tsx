"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, User, Shield, Palette, ChevronRight } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const settingsSections = [
  {
    label: "Account",
    items: [
      {
        href: "/settings/profile",
        icon: User,
        title: "Profile",
        desc: "Manage your name, avatar, and account details",
      },
      {
        href: "/settings/notifications",
        icon: Bell,
        title: "Notifications",
        desc: "Control email and in-app alert preferences",
      },
    ],
  },
  {
    label: "Security",
    items: [
      {
        href: "/settings/security",
        icon: Shield,
        title: "Password & Security",
        desc: "Change password and manage active sessions",
      },
    ],
  },
  {
    label: "Appearance",
    items: [
      {
        href: "/settings/appearance",
        icon: Palette,
        title: "Appearance",
        desc: "Theme, color accents, and display settings",
      },
    ],
  },
]

export default function SettingsPage() {
  const pathname = usePathname()

  return (
    <div className="max-w-3xl mx-auto py-12 px-6 space-y-10">
      <div>
        <h1 className="text-4xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-white/40 mt-2">Manage your account, security, and preferences.</p>
      </div>

      <div className="space-y-8">
        {settingsSections.map((section, sIdx) => (
          <motion.div
            key={section.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sIdx * 0.08 }}
          >
            <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.25em] mb-3 px-1">
              {section.label}
            </p>
            <div className="glass-premium overflow-hidden divide-y divide-white/5">
              {section.items.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-5 p-5 group transition-all hover:bg-white/5",
                      isActive && "bg-white/5"
                    )}
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center border transition-all",
                        isActive
                          ? "bg-blue-600/20 border-blue-500/30 text-blue-400"
                          : "bg-white/5 border-white/10 text-white/40 group-hover:text-white group-hover:border-white/20"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <p className={cn("text-sm font-semibold", isActive ? "text-white" : "text-white/80 group-hover:text-white")}>
                        {item.title}
                      </p>
                      <p className="text-xs text-white/30 mt-0.5">{item.desc}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 group-hover:translate-x-1 transition-all" />
                  </Link>
                )
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
