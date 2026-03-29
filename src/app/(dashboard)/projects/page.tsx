"use client"

import { useState, useEffect, Suspense } from "react"
import { Plus, FolderKanban, Zap, ChevronRight, Settings, Calendar, Users, Info, Rocket } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { PageHeader } from "@/components/layout/PageHeader"
import { GlassButton } from "@/components/ui/GlassButton"

interface Project {
  id: string
  name: string
  description?: string
  type: "KANBAN" | "SCRUM"
  workspaceId: string
  createdAt: string
  workspace: { name: string }
}

function CreateProjectModal({ 
  workspaceId, 
  onClose, 
  onCreated 
}: { 
  workspaceId: string; 
  onClose: () => void; 
  onCreated: (p: Project) => void 
}) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [type, setType] = useState<"KANBAN" | "SCRUM">("KANBAN")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, type, workspaceId }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Failed to create project")
        return
      }
      const project = await res.json()
      onCreated(project)
      onClose()
    } catch {
      setError("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed inset-x-0 top-32 mx-auto max-w-lg glass-premium z-50 p-8"
        style={{ borderRadius: "24px" }}
      >
        <h2 className="text-2xl font-bold text-white mb-1">New Project</h2>
        <p className="text-sm text-white/40 mb-8">Choose your methodology and launch your next mission.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
             <div>
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">Project Name</label>
                <input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Q3 Roadmap"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all font-medium"
                />
             </div>
             
             <div>
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">Type</label>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => setType("KANBAN")}
                        className={`p-4 rounded-xl border flex flex-col gap-2 text-left transition-all ${
                            type === "KANBAN" 
                                ? "bg-blue-600/20 border-blue-500/40 text-white" 
                                : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                        }`}
                    >
                        <FolderKanban className="w-5 h-5" />
                        <div>
                            <div className="text-sm font-bold">Kanban</div>
                            <div className="text-[10px] opacity-50">Continuous flow</div>
                        </div>
                    </button>
                    <button
                        type="button"
                        onClick={() => setType("SCRUM")}
                        className={`p-4 rounded-xl border flex flex-col gap-2 text-left transition-all ${
                            type === "SCRUM" 
                                ? "bg-purple-600/20 border-purple-500/40 text-white" 
                                : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                        }`}
                    >
                        <Zap className="w-5 h-5" />
                        <div>
                            <div className="text-sm font-bold">Scrum</div>
                            <div className="text-[10px] opacity-50">Sprints & backlog</div>
                        </div>
                    </button>
                </div>
             </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-bold text-white/40 hover:text-white transition-all">
              Cancel
            </button>
            <GlassButton
              type="submit"
              disabled={!name.trim() || loading}
              className="flex-1 py-3"
            >
              {loading ? "Launching..." : "Launch Project"}
            </GlassButton>
          </div>
        </form>
      </motion.div>
    </>
  )
}

function ProjectsContent() {
  const searchParams = useSearchParams()
  const workspaceId = searchParams.get("workspace")

  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), 10000)

    const url = workspaceId ? `/api/projects?workspaceId=${workspaceId}` : "/api/projects"
    fetch(url, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        setProjects(Array.isArray(data) ? data : [])
        setLoading(false)
        clearTimeout(id)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error("Fetch error:", err)
        setLoading(false)
        clearTimeout(id)
      })

    return () => {
      controller.abort()
      clearTimeout(id)
    }
  }, [workspaceId])

  return (
    <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full">
      <PageHeader 
        title="Projects" 
        subtitle="Manage your tactical boards and strategic backlogs across all environments."
        breadcrumbs={[{ label: "Projects" }]}
        actions={
          workspaceId && (
            <GlassButton onClick={() => setShowCreate(true)} className="gap-2">
              <Plus className="w-4 h-4" /> New Project
            </GlassButton>
          )
        }
      />

      <div className="flex-1 flex flex-col lg:flex-row gap-10">
        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="glass-card p-8 h-40 animate-pulse" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="space-y-12 py-10">
                <motion.div 
                   initial={{ opacity: 0, scale: 0.95 }}
                   animate={{ opacity: 1, scale: 1 }}
                   className="glass-island p-16 flex flex-col items-center justify-center gap-6 text-center border-dashed"
                >
                   <div className="w-24 h-24 rounded-[2.5rem] bg-white/5 flex items-center justify-center border border-white/10 group">
                      <FolderKanban className="w-10 h-10 text-white/20 group-hover:text-blue-500 transition-colors" />
                   </div>
                   <div className="max-w-md space-y-2">
                       <h3 className="text-2xl font-bold text-white">Your board is empty.</h3>
                       <p className="text-white/40">Select a workspace and launch your first project to start tracking your team's mission objectives.</p>
                   </div>
                   {!workspaceId && (
                      <Link href="/workspaces">
                         <GlassButton variant="secondary" className="gap-2">
                            <Rocket className="w-4 h-4" /> Go to Workspaces
                         </GlassButton>
                      </Link>
                   )}
                   {workspaceId && (
                      <GlassButton onClick={() => setShowCreate(true)} className="gap-2">
                         <Plus className="w-4 h-4" /> Create First Project
                      </GlassButton>
                   )}
                </motion.div>
                
                {/* Secondary Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60">
                     {[
                        { title: "Kanban", desc: "Best for ongoing support and continuous maintenance tasks." },
                        { title: "Scrum", desc: "Ideal for fast-paced feature development and product sprints." },
                        { title: "Hybrid", desc: "Mix and match methodologies across different workspaces." }
                     ].map(item => (
                        <div key={item.title} className="glass-premium p-6 space-y-2">
                           <h4 className="text-sm font-bold text-white">{item.title}</h4>
                           <p className="text-xs text-white/30">{item.desc}</p>
                        </div>
                     ))}
                </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((project, i) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group relative"
                >
                  <Link href={`/projects/${project.id}`} className="block h-full">
                    <div className="glass-card p-8 hover:scale-[1.02] hover:-rotate-1 transition-all flex flex-col h-full border-white/10 hover:border-blue-500/50">
                      <div className="flex items-start justify-between mb-6">
                        <div className={`p-4 rounded-2xl ${project.type === "SCRUM" ? "bg-purple-600/10 text-purple-400 border-purple-500/20" : "bg-blue-600/10 text-blue-400 border-blue-500/20"} border group-hover:scale-110 transition-transform`}>
                          {project.type === "SCRUM" ? <Zap className="w-6 h-6" /> : <FolderKanban className="w-6 h-6" />}
                        </div>
                        <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] group-hover:text-white/40 transition-colors">
                           # {project.workspace.name}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          {project.name}
                          <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </h3>
                        {project.description && (
                          <p className="text-xs text-white/30 line-clamp-2 leading-relaxed">{project.description}</p>
                        )}
                      </div>

                      <div className="mt-8 flex items-center justify-between">
                         <div className="flex -space-x-2">
                             {[1,2,3].map(j => (
                                <div key={j} className="w-7 h-7 rounded-full border-2 border-[#0a0c10] bg-white/5 flex items-center justify-center text-[10px] text-white/20">
                                   ?
                                </div>
                             ))}
                         </div>
                         <div className="flex items-center gap-3 text-[10px] font-bold text-white/20 uppercase tracking-widest">
                            <Calendar className="w-3 h-3" />
                            {new Date(project.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                         </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Info/Context Sidebar */}
        <div className="w-full lg:w-[320px] space-y-6 shrink-0">
             <div className="glass-premium p-6 space-y-4">
                <div className="flex items-center gap-2 text-blue-400">
                    <Info className="w-4 h-4" />
                    <h4 className="text-sm font-bold uppercase tracking-widest">Project Guidance</h4>
                </div>
                <div className="space-y-4">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-white/80">Choosing a methodology</p>
                        <p className="text-[11px] text-white/30 leading-relaxed">
                          Kanban is perfect for teams focused on maintaining a steady flow, while Scrum is optimized for delivering work in timed bursts (sprints).
                        </p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-white/80">Cross-Workspace access</p>
                        <p className="text-[11px] text-white/30 leading-relaxed">
                          Members from other workspaces cannot view these projects unless explicitly invited to the mission cluster.
                        </p>
                    </div>
                </div>
             </div>

             <div className="glass-premium p-6 bg-linear-to-br from-white/5 to-transparent relative overflow-hidden group">
                 <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                 <h4 className="text-sm font-bold text-white mb-2">Need Help?</h4>
                 <p className="text-xs text-white/30 mb-4 leading-relaxed">Check our tactical guides on how to optimize your Scrum sprint velocity.</p>
                 <button className="text-[10px] font-black uppercase text-blue-400 tracking-[0.2em] flex items-center gap-1 hover:gap-2 transition-all">
                    View Docs <ChevronRight className="w-3 h-3" />
                 </button>
             </div>
        </div>
      </div>

      <AnimatePresence>
        {showCreate && workspaceId && (
          <CreateProjectModal
            workspaceId={workspaceId}
            onClose={() => setShowCreate(false)}
            onCreated={(p) => setProjects((prev) => [p, ...prev])}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-20 animate-pulse text-white/20">Loading Boards...</div>}>
      <ProjectsContent />
    </Suspense>
  )
}
