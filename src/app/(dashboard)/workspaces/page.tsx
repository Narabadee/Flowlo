"use client"

import { useState, useEffect } from "react"
import { Plus, Layers, FolderKanban, Users, Trash2, ChevronRight, Settings } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { PageHeader } from "@/components/layout/PageHeader"
import { GlassButton } from "@/components/ui/GlassButton"

interface Workspace {
  id: string
  name: string
  slug: string
  description?: string
  createdAt: string
}

function CreateWorkspaceModal({ onClose, onCreated }: { onClose: () => void; onCreated: (w: Workspace) => void }) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Failed to create workspace")
        return
      }
      const workspace = await res.json()
      onCreated(workspace)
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
        className="fixed inset-x-0 top-32 mx-auto max-w-md glass-premium z-50 p-8"
        style={{ borderRadius: "24px" }}
      >
        <h2 className="text-xl font-bold text-white mb-1">Create Workspace</h2>
        <p className="text-sm text-white/40 mb-6">A workspace groups projects and team members together.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">Name</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Engineering Team"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">Description <span className="text-white/20">(optional)</span></label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="What does this workspace do?"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all resize-none"
            />
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-sm text-white/50 hover:text-white hover:border-white/20 transition-all">
              Cancel
            </button>
            <GlassButton
              type="submit"
              disabled={!name.trim() || loading}
              className="flex-1 py-3"
            >
              {loading ? "Creating..." : "Create Workspace"}
            </GlassButton>
          </div>
        </form>
      </motion.div>
    </>
  )
}

export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), 10000)

    fetch("/api/workspaces", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        setWorkspaces(Array.isArray(data) ? data : [])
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
  }, [])

  const colors = [
    "from-blue-600/20 to-cyan-600/20 border-blue-500/20 text-blue-400",
    "from-purple-600/20 to-pink-600/20 border-purple-500/20 text-purple-400",
    "from-emerald-600/20 to-teal-600/20 border-emerald-500/20 text-emerald-400",
    "from-amber-600/20 to-orange-600/20 border-amber-500/20 text-amber-400",
  ]

  return (
    <div className="flex-1 flex flex-col min-w-0 max-w-7xl mx-auto w-full">
      <PageHeader 
        title="Workspaces" 
        subtitle="The mission control for your teams and high-impact project clusters."
        breadcrumbs={[{ label: "Workspaces" }]}
        actions={
          <GlassButton onClick={() => setShowCreate(true)} className="gap-2">
            <Plus className="w-4 h-4" /> New Workspace
          </GlassButton>
        }
      />

      <div className="flex-1 flex flex-col">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card p-8 h-48 animate-pulse" />
            ))}
          </div>
        ) : workspaces.length === 0 ? (
          <div className="flex-1 flex flex-col lg:flex-row gap-12 items-start justify-center py-8">
            {/* Launchpad Hero */}
            <motion.div 
               initial={{ opacity: 0, y: 30 }}
               animate={{ opacity: 1, y: 0 }}
               className="flex-1 space-y-12"
            >
               <div className="space-y-4">
                  <h2 className="text-5xl md:text-6xl font-black text-white leading-tight tracking-tighter text-glow max-w-xl font-outfit">
                    Elevate your <span className="text-blue-400">collaboration</span> to light speed.
                  </h2>
                  <p className="text-lg text-white/40 max-w-lg leading-relaxed">
                    Flowlo Workspaces provide a high-fidelity environment to organize your team's most ambitious goals. Isolate your mission clusters and scale your productivity footprint.
                  </p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
                  <motion.div 
                    whileHover={{ y: -5 }}
                    className="glass-premium p-6 space-y-3 group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-400 group-hover:scale-110 group-hover:bg-blue-600/20 transition-all">
                       <Layers className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-white">Cluster Isolation</h4>
                    <p className="text-xs text-white/30 leading-relaxed">Keep Engineering, Design, and Marketing separate but synchronized.</p>
                  </motion.div>

                  <motion.div 
                    whileHover={{ y: -5 }}
                    className="glass-premium p-6 space-y-3 group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-purple-600/10 flex items-center justify-center text-purple-400 group-hover:scale-110 group-hover:bg-purple-600/20 transition-all">
                       <Users className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-white">Permission Layering</h4>
                    <p className="text-xs text-white/30 leading-relaxed">Granular access control from Admins to external Viewers.</p>
                  </motion.div>
               </div>
            </motion.div>

            {/* Float Island Interaction */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="w-full lg:w-[400px] glass-island p-10 flex flex-col items-center text-center gap-8 relative overflow-hidden group"
            >
               {/* Decorative Gradient Sweep */}
               <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-linear-to-br from-blue-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 rotate-12 pointer-events-none" />

               <div className="w-24 h-24 rounded-[2.5rem] bg-linear-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-2xl shadow-blue-500/30 accent-glow group-hover:scale-110 transition-transform duration-500">
                  <Plus className="w-10 h-10 text-white" />
               </div>
               
               <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white tracking-tight">Launch Your Workspace</h3>
                  <p className="text-sm text-white/40">Initialize your environment and start inviting your top-tier collaborators.</p>
               </div>

               <button
                  onClick={() => setShowCreate(true)}
                  className="w-full py-4 rounded-2xl bg-white text-black font-black text-sm uppercase tracking-widest hover:bg-blue-50 shadow-xl shadow-white/5 active:scale-95 transition-all"
               >
                  Create Workspace
               </button>
            </motion.div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workspaces.map((ws, i) => {
              const colorClass = colors[i % colors.length]
              const initials = ws.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
              return (
                <motion.div
                  key={ws.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-8 group hover:scale-[1.02] hover:-rotate-1 transition-all flex flex-col gap-8 h-full"
                >
                  <div className="flex items-start gap-5">
                    <div className={`w-16 h-16 rounded-4xl bg-linear-to-br border flex items-center justify-center text-xl font-black shrink-0 shadow-lg ${colorClass}`}>
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0 pr-4">
                      <h3 className="text-xl font-bold text-white group-hover:text-blue-300 transition-colors truncate">{ws.name}</h3>
                      <p className="text-xs text-white/40 mt-1 line-clamp-2 leading-relaxed">
                        {ws.description || "No description provided for this cluster."}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-col gap-3">
                    <div className="h-px bg-white/5 w-full" />
                    <div className="flex items-center justify-between">
                         <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">
                           {new Date(ws.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                         </p>
                         <div className="flex items-center gap-2">
                             <Link href={`/members?workspace=${ws.id}`} className="p-2 rounded-xl hover:bg-white/10 text-white/20 hover:text-white transition-all"><Users className="w-4 h-4" /></Link>
                             <Link href={`/settings?workspace=${ws.id}`} className="p-2 rounded-xl hover:bg-white/10 text-white/20 hover:text-white transition-all"><Settings className="w-4 h-4" /></Link>
                         </div>
                    </div>
                    <Link
                      href={`/projects?workspace=${ws.id}`}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 border border-white/5 group-hover:bg-blue-600 transition-all font-bold text-sm text-white"
                    >
                      Enter Workspace <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCreate && (
          <CreateWorkspaceModal
            onClose={() => setShowCreate(false)}
            onCreated={(w) => setWorkspaces((prev) => [w, ...prev])}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
