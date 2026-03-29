"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { 
  LayoutDashboard, 
  Layers, 
  Settings, 
  Users, 
  FolderKanban, 
  ChevronRight,
  Plus,
  Zap
} from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface Project {
  id: string
  name: string
  type: "KANBAN" | "SCRUM"
}

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Workspaces", href: "/workspaces", icon: Layers },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Members", href: "/members", icon: Users },
  { name: "Settings", href: "/settings", icon: Settings },
]

const projectColors = [
  "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "bg-rose-500/10 text-rose-400 border-rose-500/20",
]

export function Sidebar() {
  const pathname = usePathname()
  const [recentProjects, setRecentProjects] = useState<Project[]>([])

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data: Project[]) => {
        if (Array.isArray(data)) {
          setRecentProjects(data.slice(0, 5))
        }
      })
      .catch(() => {
        // silently fail — user may not be logged in
      })
  }, [])

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  return (
    <aside 
      className="fixed left-4 top-4 bottom-4 w-64 liquid-glass z-50 flex flex-col p-6 gap-8"
      style={{ borderRadius: 'var(--radius)' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-2">
        <div className="w-10 h-10 bg-blue-600 rounded-2xl accent-glow flex items-center justify-center animate-float shrink-0">
          <Layers className="text-white w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white/90">Flowlo</h1>
      </div>

      {/* Main Nav */}
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "nav-item relative group",
                active ? "nav-item-active" : "text-white/60 hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium">{item.name}</span>
              {active && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute inset-y-0 -left-6 w-1 bg-blue-500 rounded-r-full" 
                />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Recent Projects */}
      <div className="flex flex-col gap-3 flex-1 min-h-0">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em]">Recent Projects</span>
          <Link href="/projects" className="text-white/20 hover:text-white transition-colors">
            <Plus className="w-3 h-3" />
          </Link>
        </div>
        <div className="flex flex-col gap-0.5 overflow-y-auto custom-scrollbar">
          {recentProjects.length === 0 ? (
            <Link
              href="/projects"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 group transition-all border border-dashed border-white/10 text-white/20 hover:text-white hover:border-white/20"
            >
              <Plus className="w-4 h-4" />
              <span className="text-xs">Create first project</span>
            </Link>
          ) : (
            recentProjects.map((project, i) => {
              const colorClass = projectColors[i % projectColors.length]
              const initials = project.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
              const projectActive = pathname.startsWith(`/projects/${project.id}`)

              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-xl group transition-all",
                    projectActive ? "bg-white/10" : "hover:bg-white/5"
                  )}
                >
                  <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold border shrink-0", colorClass)}>
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={cn(
                      "text-xs font-medium block truncate transition-colors",
                      projectActive ? "text-white" : "text-white/50 group-hover:text-white"
                    )}>
                      {project.name}
                    </span>
                    <span className="text-[9px] text-white/20 uppercase tracking-widest flex items-center gap-1">
                      {project.type === "SCRUM" && <Zap className="w-2.5 h-2.5" />}
                      {project.type}
                    </span>
                  </div>
                  <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-white/20 shrink-0" />
                </Link>
              )
            })
          )}
        </div>
      </div>

      {/* Create Workspace CTA */}
      <div className="mt-auto">
        <Link
          href="/workspaces"
          className="w-full flex items-center gap-3 p-3 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 text-white/50 hover:text-white transition-all group"
        >
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-sm font-medium">Create Workspace</span>
        </Link>
      </div>
    </aside>
  )
}
