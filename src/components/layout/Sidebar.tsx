"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  Layers, 
  Settings, 
  Users, 
  FolderKanban, 
  ChevronRight,
  Plus
} from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { GlassButton } from "@/components/ui/GlassButton"

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Workspaces", href: "/workspaces", icon: Layers },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Members", href: "/members", icon: Users },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside 
      className="fixed left-4 top-4 bottom-4 w-64 liquid-glass z-50 flex flex-col p-6 gap-8"
      style={{ borderRadius: 'var(--radius)' }}
    >
      <div className="flex items-center gap-3 px-2">
        <div className="w-10 h-10 bg-blue-600 rounded-2xl accent-glow flex items-center justify-center animate-float">
          <Layers className="text-white w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white/90">Flowlo</h1>
      </div>

      <nav className="flex flex-col gap-2 flex-grow overflow-y-auto pr-2 custom-scrollbar">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "nav-item relative group",
                isActive ? "nav-item-active" : "text-white/60 hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.name}</span>
              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute inset-y-0 -left-6 w-1 bg-blue-500 rounded-r-full" 
                />
              )}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto">
        <GlassButton className="w-full flex items-center gap-3 p-3 text-white/80 hover:text-white transition-all">
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
          Create Workspace
        </GlassButton>
      </div>
    </aside>
  )
}
