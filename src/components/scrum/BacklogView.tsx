"use client"

import React, { useState, useEffect } from "react"
import { TaskWithAssignees, SprintWithTasks } from "@/types/board"
import { GlassButton } from "@/components/ui/GlassButton"
import { Plus, ChevronDown, ChevronRight, Calendar, Info, MoreVertical } from "lucide-react"
import { cn } from "@/lib/utils"

interface BacklogViewProps {
  projectId: string
  onAddTask: () => void
}

export function BacklogView({ projectId, onAddTask }: BacklogViewProps) {
  const [backlog, setBacklog] = useState<TaskWithAssignees[]>([])
  const [sprints, setSprints] = useState<SprintWithTasks[]>([])
  const [epics, setEpics] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedSprints, setExpandedSprints] = useState<Record<string, boolean>>({})
  const [selectedEpicId, setSelectedEpicId] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const [backlogRes, sprintsRes, epicsRes] = await Promise.all([
          fetch(`/api/projects/${projectId}/backlog`),
          fetch(`/api/projects/${projectId}/sprints`),
          fetch(`/api/projects/${projectId}/epics`)
        ])
        
        const backlogData = await backlogRes.json()
        const sprintsData = await sprintsRes.json()
        const epicsData = await epicsRes.json()
        
        setBacklog(backlogData)
        setSprints(sprintsData)
        setEpics(epicsData)
      } catch (err) {
        console.error("Failed to fetch backlog data:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [projectId])

  const toggleSprint = (id: string) => {
    setExpandedSprints(prev => ({ ...prev, [id]: !prev[id] }))
  }

  if (loading) return <div className="p-8 text-white/20">Loading backlog...</div>

  return (
    <div className="flex gap-8 pb-20 items-start">
      {/* Epics Sidebar */}
      <div className="w-72 shrink-0 flex flex-col gap-4 sticky top-0">
        <div className="flex items-center justify-between px-2">
            <h2 className="text-sm font-black text-white/30 uppercase tracking-[0.2em]">Epics</h2>
            <button className="p-1 hover:bg-white/5 rounded text-white/40 hover:text-white transition-all">
                <Plus className="w-3.5 h-3.5" />
            </button>
        </div>
        <div className="flex flex-col gap-2">
            <button 
                onClick={() => setSelectedEpicId(null)}
                className={cn(
                    "flex items-center justify-between p-3 rounded-xl transition-all text-left group border",
                    !selectedEpicId ? "bg-white/10 border-white/10 text-white" : "text-white/40 hover:text-white/60 border-transparent"
                )}
            >
                <span className="text-xs font-bold">All Issues</span>
                <span className="text-[10px] opacity-40">{(backlog.length + sprints.reduce((acc, s) => acc + (s.tasks?.length || 0), 0))}</span>
            </button>
            {epics.map((epic) => (
                <button 
                    key={epic.id}
                    onClick={() => setSelectedEpicId(epic.id)}
                    className={cn(
                        "flex flex-col gap-2 p-3 rounded-xl transition-all text-left group border",
                        selectedEpicId === epic.id ? "bg-white/10 border-white/10 text-white" : "text-white/40 hover:text-white/60 border-transparent"
                    )}
                >
                    <div className="flex items-center justify-between pointer-events-none">
                        <span className="text-xs font-bold truncate">{epic.name}</span>
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: epic.color }} />
                    </div>
                    {/* Progress Bar Mini */}
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div 
                            className="h-full transition-all duration-500" 
                            style={{ 
                                width: '40%', // Mock for now
                                backgroundColor: epic.color 
                            }} 
                        />
                    </div>
                </button>
            ))}
        </div>
      </div>

      {/* Main Backlog Area */}
      <div className="flex-1 flex flex-col gap-8">
        {/* Sprints Group */}
        <div className="flex flex-col gap-4">
            {sprints.map((sprint) => (
            <div key={sprint.id} className="liquid-glass rounded-2xl border border-white/5 overflow-hidden">
                <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => toggleSprint(sprint.id)}
                >
                <div className="flex items-center gap-4">
                    {expandedSprints[sprint.id] ? <ChevronDown className="w-5 h-5 text-white/20" /> : <ChevronRight className="w-5 h-5 text-white/20" />}
                    <h3 className="font-semibold text-white/90">{sprint.name}</h3>
                    <span className={cn(
                    "px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider",
                    sprint.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-white/5 text-white/40 border border-white/10"
                    )}>
                    {sprint.status}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-white/20">
                    <Calendar className="w-3.5 h-3.5" />
                    {sprint.startDate ? new Date(sprint.startDate).toLocaleDateString() : "No date"} 
                    {" - "} 
                    {sprint.endDate ? new Date(sprint.endDate).toLocaleDateString() : "No date"}
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-xs text-white/20 mr-2">{sprint.tasks?.length || 0} tasks</span>
                    <div className="h-4 w-px bg-white/10" />
                    <button className="text-[10px] font-black uppercase text-blue-400 hover:text-blue-300 transition-colors">Complete Sprint</button>
                    <MoreVertical className="w-4 h-4 text-white/10 hover:text-white/40" />
                </div>
                </div>
                
                {expandedSprints[sprint.id] && (
                <div className="p-2 pt-0 flex flex-col gap-1">
                    {sprint.tasks?.length === 0 ? (
                        <div className="p-8 text-center border-t border-white/5 border-dashed">
                        <p className="text-sm text-white/10 italic">No tasks assigned to this sprint.</p>
                        </div>
                    ) : (
                        sprint.tasks?.map((task, idx) => (
                        <div key={task.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-all group">
                            <div className="flex items-center gap-4">
                                <span className="text-[10px] font-bold text-white/20 tracking-wider w-16">{task.key || `T-${idx}`}</span>
                                <div className={cn(
                                    "w-1.5 h-1.5 rounded-full",
                                    task.priority === "CRITICAL" ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]" :
                                    task.priority === "HIGH" ? "bg-orange-500" :
                                    task.priority === "MEDIUM" ? "bg-blue-500" : "bg-white/20"
                                )} />
                                <span className="text-sm text-white/70 group-hover:text-white transition-colors">{task.title}</span>
                            </div>
                            <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className={cn(
                                    "text-[10px] font-bold px-2 py-0.5 rounded border",
                                    task.type === "BUG" ? "text-rose-400 border-rose-400/20 bg-rose-400/5" :
                                    task.type === "STORY" ? "text-emerald-400 border-emerald-400/20 bg-emerald-400/5" :
                                    "text-blue-400 border-blue-400/20 bg-blue-400/5"
                                )}>
                                    {task.type || "TASK"}
                                </span>
                                <span className="text-xs text-white/20">SP: {task.storyPoints || 0}</span>
                                <div className="w-6 h-6 rounded-full bg-white/5 border border-white/5" />
                            </div>
                        </div>
                        ))
                    )}
                </div>
                )}
            </div>
            ))}
        </div>

        {/* Backlog Group */}
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-black text-white/30 uppercase tracking-[0.2em]">Backlog</h2>
                    <span className="text-xs text-white/20 bg-white/5 px-2 py-0.5 rounded-full font-bold">{backlog.length}</span>
                </div>
                <GlassButton onClick={onAddTask} className="h-8 px-3 text-xs gap-2">
                    <Plus className="w-3.5 h-3.5" /> New Task
                </GlassButton>
            </div>

            <div className="liquid-glass rounded-2xl border border-white/5 p-2 flex flex-col gap-1 min-h-[100px]">
            {backlog.length === 0 ? (
                <div className="p-12 text-center">
                    <Info className="w-8 h-8 text-white/5 mx-auto mb-3" />
                    <p className="text-sm text-white/20 italic">The backlog is empty.</p>
                </div>
            ) : (
                backlog.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-all group cursor-grab active:cursor-grabbing border border-transparent hover:border-white/5">
                        <div className="flex items-center gap-4">
                            <div className="flex flex-col gap-1 items-center justify-center opacity-20 group-hover:opacity-40">
                                <div className="w-1 h-1 rounded-full bg-white" />
                                <div className="w-1 h-1 rounded-full bg-white" />
                                <div className="w-1 h-1 rounded-full bg-white" />
                            </div>
                            <span className="text-[10px] font-bold text-white/20 tracking-wider w-16">{task.key || "TASK"}</span>
                            <div className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                task.priority === "CRITICAL" ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]" :
                                task.priority === "HIGH" ? "bg-orange-500" :
                                task.priority === "MEDIUM" ? "bg-blue-500" : "bg-white/20"
                            )} />
                            <span className="text-sm text-white/70 group-hover:text-white transition-colors">{task.title}</span>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3">
                                {task.type && (
                                    <span className={cn(
                                        "text-[10px] font-bold px-2 py-0.5 rounded border",
                                        task.type === "BUG" ? "text-rose-400 border-rose-400/20" :
                                        task.type === "STORY" ? "text-emerald-400 border-emerald-400/20" :
                                        "text-blue-400 border-blue-400/20"
                                    )}>
                                        {task.type}
                                    </span>
                                )}
                                {task.storyPoints && (
                                    <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                                        {task.storyPoints}
                                    </span>
                                )}
                                <div className="w-6 h-6 rounded-full bg-white/5 border border-white/5" />
                            </div>
                        </div>
                    </div>
                ))
            )}
            </div>
        </div>
      </div>
    </div>
  )
}
