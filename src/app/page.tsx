"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, BarChart3, Clock, Rocket, FolderKanban, Zap, ArrowRight, CheckCircle2 } from "lucide-react"
import { motion } from "framer-motion"

interface Project {
  id: string
  name: string
  type: "KANBAN" | "SCRUM"
  _count: { tasks: number }
  workspace: { name: string }
  updatedAt: string
}

interface StatsData {
  totalProjects: number
  totalTasks: number
  activeSprints: number
}

const colors = [
  { bg: "from-blue-600/20 to-cyan-600/20", border: "border-blue-500/20", text: "text-blue-400", glow: "shadow-blue-500/20" },
  { bg: "from-purple-600/20 to-pink-600/20", border: "border-purple-500/20", text: "text-purple-400", glow: "shadow-purple-500/20" },
  { bg: "from-emerald-600/20 to-teal-600/20", border: "border-emerald-500/20", text: "text-emerald-400", glow: "shadow-emerald-500/20" },
  { bg: "from-amber-600/20 to-orange-600/20", border: "border-amber-500/20", text: "text-amber-400", glow: "shadow-amber-500/20" },
]

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [stats, setStats] = useState<StatsData>({ totalProjects: 0, totalTasks: 0, activeSprints: 0 })
  const [loading, setLoading] = useState(true)
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => {
        if (r.ok) {
          setLoggedIn(true)
          return r.json()
        }
        return []
      })
      .then((data: Project[]) => {
        if (Array.isArray(data)) {
          setProjects(data.slice(0, 4))
          setStats({
            totalProjects: data.length,
            totalTasks: data.reduce((sum, p) => sum + (p._count?.tasks || 0), 0),
            activeSprints: data.filter((p) => p.type === "SCRUM").length,
          })
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const statCards = [
    { label: "Projects", value: stats.totalProjects, icon: FolderKanban, color: "text-blue-400", bg: "bg-blue-500/10" },
    { label: "Total Tasks", value: stats.totalTasks, icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Scrum Boards", value: stats.activeSprints, icon: Zap, color: "text-purple-400", bg: "bg-purple-500/10" },
  ]

  return (
    <div className="space-y-10">
      {/* Header */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
        <h2 className="text-4xl font-bold tracking-tight text-white">
          Welcome to <span className="text-blue-400">Flowlo</span>
        </h2>
        <p className="text-white/50 text-lg max-w-2xl">
          Your modern Kanban and Scrum workspace. Plan sprints, move tasks, and ship faster.
        </p>
      </motion.section>

      {/* Stats Row */}
      {loggedIn && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4"
        >
          {statCards.map((card, i) => (
            <div key={card.label} className="glass-card p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl ${card.bg} flex items-center justify-center shrink-0`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-2xl font-black text-white">{loading ? "—" : card.value}</p>
                <p className="text-xs text-white/40">{card.label}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <Link href="/projects" className="glass-premium glass-refraction light-sweep-trigger p-6 flex flex-col gap-4 group cursor-pointer hover:scale-[1.02] transition-all">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">New Project</h3>
            <p className="text-white/50 text-sm">Initialize a Kanban or Scrum board.</p>
          </div>
        </Link>

        <Link href="/projects" className="glass-premium glass-refraction light-sweep-trigger p-6 flex flex-col gap-4 group cursor-pointer hover:scale-[1.02] transition-all">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Analytics</h3>
            <p className="text-white/50 text-sm">View team velocity and burn-down charts.</p>
          </div>
        </Link>

        <Link href="/projects" className="glass-premium glass-refraction light-sweep-trigger p-6 flex flex-col gap-4 group cursor-pointer hover:scale-[1.02] transition-all">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Active Sprints</h3>
            <p className="text-white/50 text-sm">Track progress on current team goals.</p>
          </div>
        </Link>
      </motion.div>

      {/* Recent Projects */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white flex items-center gap-3">
            <Rocket className="w-5 h-5 text-blue-500" />
            Recent Projects
          </h3>
          <Link href="/projects" className="flex items-center gap-1 text-blue-400 text-sm font-medium hover:text-blue-300 transition-colors">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => <div key={i} className="glass-card h-24 animate-pulse" />)}
          </div>
        ) : !loggedIn ? (
          <div className="glass-premium p-10 flex flex-col items-center justify-center gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
              <FolderKanban className="w-8 h-8 text-white/20" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Sign in to get started</h4>
              <p className="text-sm text-white/40 mt-1">Sign in to see your projects and team activity.</p>
            </div>
            <Link href="/auth/signin" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-bold text-white transition-all">
              Sign In
            </Link>
          </div>
        ) : projects.length === 0 ? (
          <div className="glass-premium p-10 flex flex-col items-center justify-center gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
              <FolderKanban className="w-8 h-8 text-white/20" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">No projects yet</h4>
              <p className="text-sm text-white/40 mt-1">Create your first project to start tracking work.</p>
            </div>
            <Link href="/projects" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-bold text-white transition-all">
              <Plus className="w-4 h-4 inline mr-2" />
              Create Project
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project, i) => {
              const color = colors[i % colors.length]
              const initials = project.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06 }}
                >
                  <Link
                    href={`/projects/${project.id}`}
                    className="glass-card p-5 flex items-center gap-5 group hover:scale-[1.02] hover:border-white/20 transition-all relative overflow-hidden"
                  >
                    <div className={`w-14 h-14 bg-gradient-to-br ${color.bg} border ${color.border} flex items-center justify-center text-xl font-black ${color.text} shrink-0`} style={{ borderRadius: 'var(--radius)' }}>
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-base font-semibold text-white group-hover:text-blue-300 transition-colors truncate">{project.name}</h4>
                        {project.type === "SCRUM" && (
                          <span className="text-[9px] font-black text-purple-400 bg-purple-500/10 border border-purple-500/20 px-1.5 py-0.5 rounded-full uppercase tracking-widest shrink-0">Scrum</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-white/30">
                        <span>{project.workspace.name}</span>
                        <span>·</span>
                        <span>{project._count.tasks} tasks</span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/10 group-hover:text-white/50 group-hover:translate-x-1 transition-all shrink-0" />
                    <div className="absolute right-0 top-0 h-full w-0.5 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.section>
    </div>
  )
}
