"use client"

import { useState, useEffect, Suspense } from "react"
import { Users, Crown, Shield, Eye, Mail, Trash2, UserPlus, Info, Check, X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useSearchParams } from "next/navigation"
import Image from "next/image"
import { PageHeader } from "@/components/layout/PageHeader"
import { GlassButton } from "@/components/ui/GlassButton"

interface Member {
  id: string
  role: "ADMIN" | "MEMBER" | "VIEWER"
  createdAt: string
  user: {
    id: string
    name?: string
    email?: string
    image?: string
  }
}

interface Workspace {
  id: string
  name: string
}

function InviteMemberModal({
  workspaceId,
  onClose,
  onInvited,
}: {
  workspaceId: string
  onClose: () => void
  onInvited: () => void
}) {
  const [email, setEmail] = useState("")
  const [role, setRole] = useState("MEMBER")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to invite member")
        return
      }
      onInvited()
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
        <h2 className="text-xl font-bold text-white mb-1 font-outfit">Invite Member</h2>
        <p className="text-sm text-white/40 mb-8">They must already have a Flowlo account to be added.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">Email Address</label>
            <input
              autoFocus
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@company.com"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">Role Assignment</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { value: "ADMIN", label: "Admin", icon: Crown, desc: "Full control over workspace settings" },
                { value: "MEMBER", label: "Member", icon: Shield, desc: "Can manage projects and tasks" },
                { value: "VIEWER", label: "Viewer", icon: Eye, desc: "Read-only access to mission data" },
              ].map(({ value, label, icon: Icon, desc }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRole(value)}
                  className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                    role === value
                      ? "bg-blue-600/20 border-blue-500/40 text-white"
                      : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                  }`}
                >
                  <div className={`p-2 rounded-lg ${role === value ? "bg-blue-500/20" : "bg-white/5"}`}>
                     <Icon className="w-5 h-5 shrink-0" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">{label}</div>
                    <div className="text-[10px] opacity-40 leading-tight">{desc}</div>
                  </div>
                  {role === value && <Check className="w-4 h-4 ml-auto text-blue-400" />}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-sm font-bold text-white/40 hover:text-white transition-all">
              Cancel
            </button>
            <GlassButton
              type="submit"
              disabled={!email.trim() || loading}
              className="flex-1 py-3"
            >
              {loading ? "Inviting..." : "Send Invite"}
            </GlassButton>
          </div>
        </form>
      </motion.div>
    </>
  )
}

function MembersContent() {
  const searchParams = useSearchParams()
  const workspaceId = searchParams.get("workspace")

  const [members, setMembers] = useState<Member[]>([])
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [selectedWs, setSelectedWs] = useState<string>(workspaceId || "")
  const [loading, setLoading] = useState(false)
  const [showInvite, setShowInvite] = useState(false)

  useEffect(() => {
    fetch("/api/workspaces")
      .then((r) => r.json())
      .then((data: Workspace[]) => {
        if (Array.isArray(data)) {
          setWorkspaces(data)
          if (!selectedWs && data.length > 0) {
            setSelectedWs(data[0].id)
          }
        }
      })
  }, [])

  useEffect(() => {
    if (!selectedWs) return
    setLoading(true)
    fetch(`/api/workspaces/${selectedWs}/members`)
      .then((r) => r.json())
      .then((data) => {
        setMembers(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [selectedWs])

  const roleConfig = {
    ADMIN: { label: "Admin", icon: Crown, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
    MEMBER: { label: "Member", icon: Shield, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
    VIEWER: { label: "Viewer", icon: Eye, color: "text-white/40 bg-white/5 border-white/10" },
  }

  const handleRemove = async (userId: string) => {
    if (!selectedWs) return
    if (!confirm("Remove this member from the workspace?")) return
    await fetch(`/api/workspaces/${selectedWs}/members`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    })
    setMembers((prev) => prev.filter((m) => m.user.id !== userId))
  }

  return (
    <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full">
      <PageHeader 
        title="Members" 
        subtitle="Manage access, assign tactical roles, and collaborate with your elite team members."
        breadcrumbs={[{ label: "Members" }]}
        actions={
          selectedWs && (
            <GlassButton onClick={() => setShowInvite(true)} className="gap-2">
              <UserPlus className="w-4 h-4" /> Invite Member
            </GlassButton>
          )
        }
      />

      <div className="flex-1 flex flex-col lg:flex-row gap-10">
        {/* Main List */}
        <div className="flex-1 min-w-0 space-y-8">
          {/* Workspace Selector (Themed) */}
          {workspaces.length > 0 && (
            <div className="flex gap-2 flex-wrap items-center">
              <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mr-2">Environment:</span>
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => setSelectedWs(ws.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    selectedWs === ws.id
                      ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20"
                      : "bg-white/5 border-white/5 text-white/30 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {ws.name}
                </button>
              ))}
            </div>
          )}

          {/* Members Content */}
          {!selectedWs ? (
            <div className="glass-island p-20 flex flex-col items-center justify-center gap-4 text-center border-dashed">
              <Users className="w-12 h-12 text-white/10" />
              <div className="max-w-xs space-y-2">
                 <h3 className="text-xl font-bold text-white">No environment selected.</h3>
                 <p className="text-sm text-white/30">Connect to a workspace to manage its active member directory.</p>
              </div>
            </div>
          ) : loading ? (
             <div className="space-y-3">
                {[1,2,3,4].map(i => (
                   <div key={i} className="glass-card h-20 animate-pulse" />
                ))}
             </div>
          ) : (
            <div className="glass-island overflow-hidden border-white/10">
              <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
                <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Active Directory • {members.length} {members.length === 1 ? "Operator" : "Operators"}</span>
                <div className="flex items-center gap-1">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                   <span className="text-[10px] text-white/20">Sync Active</span>
                </div>
              </div>
              <div className="divide-y divide-white/5">
                {members.length === 0 ? (
                   <div className="p-20 text-center text-white/20 text-sm font-bold italic">
                      No members detected in this cluster.
                   </div>
                ) : (
                   members.map((member, i) => {
                     const config = roleConfig[member.role]
                     const RoleIcon = config.icon
                     const initials = member.user.name
                       ? member.user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
                       : member.user.email?.[0].toUpperCase() || "?"

                     return (
                       <motion.div
                         key={member.id}
                         initial={{ opacity: 0, x: -10 }}
                         animate={{ opacity: 1, x: 0 }}
                         transition={{ delay: i * 0.04 }}
                         className="flex items-center gap-6 p-6 hover:bg-white/2 transition-all group"
                       >
                         <div className="relative shrink-0">
                            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-white/5 border border-white/10 flex items-center justify-center text-lg font-black text-white shadow-xl group-hover:scale-110 transition-transform">
                              {member.user.image ? (
                                <Image src={member.user.image} alt={member.user.name || ""} width={48} height={48} className="w-full h-full object-cover" />
                              ) : (
                                initials
                              )}
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-lg bg-[#0a0c10] border border-white/10 flex items-center justify-center p-1 shadow-2xl">
                               <RoleIcon className={`w-3 h-3 ${config.color.split(" ").filter(c => c.startsWith("text-")).join(" ")}`} />
                            </div>
                         </div>
                         
                         <div className="flex-1 min-w-0 pr-4">
                           <div className="flex items-center gap-2">
                              <p className="text-base font-bold text-white group-hover:text-blue-400 transition-colors truncate">{member.user.name || "Anonymous Member"}</p>
                              {member.role === "ADMIN" && <Crown className="w-3.5 h-3.5 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />}
                           </div>
                           <p className="text-xs text-white/20 mt-0.5 font-medium">{member.user.email}</p>
                         </div>

                         <div className={`hidden md:flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full border ${config.color} transition-all`}>
                           <RoleIcon className="w-3.5 h-3.5" />
                           {config.label}
                         </div>

                         <button
                           onClick={() => handleRemove(member.user.id)}
                           className="p-3 rounded-xl opacity-0 group-hover:opacity-100 text-white/20 hover:text-rose-400 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20"
                           title="Decommission member"
                         >
                           <Trash2 className="w-4 h-4" />
                         </button>
                       </motion.div>
                     )
                   })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Tactical Guidance Sidebar */}
        <div className="w-full lg:w-[320px] space-y-6 shrink-0">
            <div className="glass-premium p-8 space-y-6">
               <div className="flex items-center gap-2 text-amber-500/80">
                  <Crown className="w-5 h-5 shrink-0" />
                  <h4 className="text-sm font-black uppercase tracking-widest text-glow">Permissions</h4>
               </div>
               
               <div className="space-y-6">
                  {[
                     { 
                        role: "Admin", 
                        icon: Crown, 
                        color: "text-amber-400", 
                        permissions: ["Manage billing", "Edit environment", "Delete cluster"] 
                     },
                     { 
                        role: "Member", 
                        icon: Shield, 
                        color: "text-blue-400", 
                        permissions: ["Modify projects", "Assign missions", "Leave comments"] 
                     },
                     { 
                        role: "Viewer", 
                        icon: Eye, 
                        color: "text-white/40", 
                        permissions: ["Read-only access", "Export reports"] 
                     }
                  ].map(item => (
                     <div key={item.role} className="space-y-3">
                        <div className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-widest ${item.color}`}>
                           <item.icon className="w-3.5 h-3.5" />
                           {item.role}
                        </div>
                        <ul className="space-y-2">
                           {item.permissions.map(p => (
                              <li key={p} className="flex items-center gap-2 text-[10px] text-white/30 font-medium leading-none">
                                 <Check className="w-3 h-3 text-blue-500/40" />
                                 {p}
                              </li>
                           ))}
                        </ul>
                     </div>
                  ))}
               </div>
            </div>

            <div className="glass-premium p-8 space-y-4">
               <div className="flex items-center gap-2 text-white/40">
                  <Info className="w-4 h-4" />
                  <h4 className="text-xs font-black uppercase tracking-widest">Team Dynamics</h4>
               </div>
               <p className="text-[11px] text-white/20 leading-relaxed italic">
                 "Collaboration is the catalyst that turns ambition into reality. Ensure your board roles are assigned for maximum efficiency."
               </p>
            </div>
        </div>
      </div>

      <AnimatePresence>
        {showInvite && selectedWs && (
          <InviteMemberModal
            workspaceId={selectedWs}
            onClose={() => setShowInvite(false)}
            onInvited={() => {
              fetch(`/api/workspaces/${selectedWs}/members`)
                .then((r) => r.json())
                .then((data) => setMembers(Array.isArray(data) ? data : []))
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default function MembersPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-20 animate-pulse text-white/20 italic">Loading Tactical Roster...</div>}>
      <MembersContent />
    </Suspense>
  )
}
