"use client"

import React, { useMemo, useRef, useEffect, useState } from "react"
import { TaskWithAssignees } from "@/types/board"
import { addDays, format, startOfMonth, eachDayOfInterval, isSameDay, isToday, isWeekend, subDays, startOfDay } from "date-fns"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, Target, Users, CheckCircle2, Clock, Calendar } from "lucide-react"

interface TimelineViewProps {
  tasks: TaskWithAssignees[]
  loading?: boolean
}

export function TimelineView({ tasks, loading }: TimelineViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [viewDate, setViewDate] = useState(startOfMonth(new Date()))
  
  // Generate date range (90 days for better context)
  const days = useMemo(() => {
    const start = subDays(viewDate, 15) // Show 15 days before for context
    const end = addDays(start, 90)
    return eachDayOfInterval({ start, end })
  }, [viewDate])

  const monthMarkers = useMemo(() => {
    const markers: { month: string, days: number }[] = []
    let currentMonth = format(days[0], "MMMM yyyy")
    let count = 0
    
    days.forEach((day, idx) => {
      const monthLabel = format(day, "MMMM yyyy")
      if (monthLabel !== currentMonth) {
        markers.push({ month: currentMonth, days: count })
        currentMonth = monthLabel
        count = 1
      } else {
        count++
      }
      if (idx === days.length - 1) {
        markers.push({ month: currentMonth, days: count })
      }
    })
    return markers
  }, [days])

  // Auto-scroll to today
  useEffect(() => {
    if (containerRef.current) {
      const todayIdx = days.findIndex(d => isToday(d))
      if (todayIdx !== -1) {
        const scrollPos = todayIdx * 48 - (containerRef.current.clientWidth / 2) + 256
        containerRef.current.scrollLeft = Math.max(0, scrollPos)
      }
    }
  }, [days])

  if (loading) return <div className="p-8 text-white/20">Loading timeline...</div>

  // Filter tasks that have dates and group by Epic
  const timedTasks = tasks.filter(t => t.startDate && t.endDate)
  
  // Grouping logic
  const tasksByEpic = useMemo(() => {
    const groups: Record<string, { name: string, color: string, tasks: TaskWithAssignees[] }> = {}
    
    timedTasks.forEach(task => {
        const epicId = task.epicId || "none"
        if (!groups[epicId]) {
            groups[epicId] = { 
                name: task.epic?.name || "No Epic", 
                color: task.epic?.color || "#94a3b8",
                tasks: [] 
            }
        }
        groups[epicId].tasks.push(task)
    })
    
    return Object.entries(groups).sort((a, b) => a[0] === "none" ? 1 : b[0] === "none" ? -1 : 0)
  }, [timedTasks])

  return (
    <div className="flex flex-col h-full liquid-glass rounded-3xl border border-white/5 overflow-hidden shadow-2xl animate-fade-in relative backdrop-blur-md">
      
      {/* Timeline Controls */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/2 z-40 relative">
        <div className="flex items-center gap-6">
            <h2 className="text-sm font-black text-white/40 uppercase tracking-[0.2em] flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-400" />
                Roadmap Timeline
            </h2>
            <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/5">
                <button 
                  onClick={() => setViewDate(d => subDays(d, 30))}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-all"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setViewDate(startOfMonth(new Date()))}
                  className="px-4 py-1 text-[10px] font-black text-white/60 hover:text-white transition-all uppercase tracking-widest"
                >
                    Today
                </button>
                <button 
                  onClick={() => setViewDate(d => addDays(d, 30))}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-all"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
        <div className="flex items-center gap-6 text-[10px] font-black text-white/20 uppercase tracking-[0.15em]">
            <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full border border-blue-500/50 bg-blue-500/20 shadow-[0_0_8px_rgba(59,130,246,0.2)]" />
                In Progress
            </div>
            <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full border border-emerald-500/50 bg-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.2)]" />
                Done
            </div>
        </div>
      </div>

      <div ref={containerRef} className="overflow-x-auto custom-scrollbar flex-1 relative scroll-smooth bg-[#0a0c10]/40">
        <div className="inline-block min-w-full">
          {/* Timeline Header */}
          <div className="flex border-b border-white/5 bg-[#0a0c10] sticky top-0 z-30">
            <div className="w-64 shrink-0 px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-[0.2em] border-r border-white/10 bg-[#0a0c10] sticky left-0 z-40">
              Project Structure
            </div>
            <div className="flex flex-col">
              <div className="flex border-b border-white/10 h-10 items-center">
                {monthMarkers.map((marker, i) => (
                  <div 
                    key={i} 
                    className="h-full flex items-center px-4 text-[11px] font-black text-white/20 uppercase tracking-[0.25em] border-r border-white/10 bg-white-[0.01]"
                    style={{ width: `${marker.days * 48}px` }}
                  >
                    {marker.month}
                  </div>
                ))}
              </div>
              <div className="flex h-12">
                {days.map((day, idx) => (
                  <div 
                    key={idx} 
                    className={cn(
                      "w-[48px] shrink-0 flex flex-col items-center justify-center gap-1 border-r border-white/10 transition-colors",
                      isWeekend(day) ? "bg-white-[0.015]" : "",
                      isToday(day) ? "bg-blue-500/10 relative" : ""
                    )}
                  >
                    <span className="text-[9px] font-black text-white/10 uppercase tracking-tighter">{format(day, "eee")}</span>
                    <span className={cn(
                        "text-xs font-bold",
                        isToday(day) ? "text-blue-400" : "text-white/30"
                    )}>{format(day, "d")}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Timeline Body */}
          <div className="flex flex-col min-h-[500px] relative">
            
            {/* Grid Background Lines */}
            <div className="absolute inset-0 flex pointer-events-none z-0">
                <div className="w-64 border-r border-white/10 sticky left-0 bg-[#0a0c10]/95 backdrop-blur-md z-10 shadow-[4px_0_24px_rgba(0,0,0,0.5)]" />
                {days.map((day, i) => (
                    <div 
                        key={i} 
                        className={cn(
                            "w-[48px] h-full border-r border-white-[0.05]",
                            isWeekend(day) && "bg-white-[0.015]"
                        )} 
                    />
                ))}
            </div>

            {timedTasks.length === 0 ? (
              <div className="p-24 text-center text-white/10 italic text-sm relative z-10 flex flex-col items-center">
                <Target className="w-16 h-16 mb-4 opacity-5" />
                No scheduled tasks found in your project.<br/>Use the board or list view to set task dates.
              </div>
            ) : (
                tasksByEpic.map(([epicId, group]) => (
                    <React.Fragment key={epicId}>
                        {/* Epic Row Header */}
                        <div className="flex bg-white-[0.03] border-b border-white/10 z-20">
                            <div 
                                className="w-64 shrink-0 px-6 py-2.5 sticky left-0 bg-[#0a0c10] border-r border-white/10 z-30"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.1)]" style={{ backgroundColor: group.color }} />
                                    <span className="text-[10px] font-black text-white/50 uppercase tracking-widest truncate">{group.name}</span>
                                </div>
                            </div>
                            <div className="flex-1 h-9" />
                        </div>

                        {/* Task Rows */}
                        {group.tasks.map((task) => {
                            const taskStart = startOfDay(new Date(task.startDate!))
                            const taskEnd = startOfDay(new Date(task.endDate!))
                            
                            const startIdx = days.findIndex(d => isSameDay(d, taskStart))
                            const endIdx = days.findIndex(d => isSameDay(d, taskEnd))
                            
                            if (startIdx === -1 && endIdx === -1) return null

                            const safeStart = Math.max(0, startIdx)
                            const safeEnd = endIdx === -1 ? days.length - 1 : endIdx
                            const duration = safeEnd - safeStart + 1

                            // Status identification
                            const isDone = task.columnId === "cl-col-3" || task.columnId === "done" 
                            const isInProgress = task.columnId === "cl-col-2" || task.columnId === "doing"

                            return (
                                <div key={task.id} className="flex border-b border-white/5 group hover:bg-white-[0.02] transition-colors relative z-10">
                                    <div className="w-64 shrink-0 px-6 py-4 border-r border-white/10 bg-[#0a0c10] sticky left-0 z-30 group-hover:bg-[#12161e] transition-colors">
                                        <div className="flex flex-col gap-1 max-w-full">
                                            <span className="text-[12px] font-bold text-white/80 truncate tracking-tight group-hover:text-blue-400 transition-colors">
                                                {task.title}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[9px] font-black text-white/20 uppercase tracking-widest bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                                                    {task.key || "TASK"}
                                                </span>
                                                {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500/40" />}
                                                {isInProgress && <Clock className="w-3.5 h-3.5 text-blue-500/40" />}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex relative items-center py-3.5 overflow-visible">
                                        {/* Task Bar */}
                                        <div 
                                            className={cn(
                                                "h-8 rounded-xl relative z-20 flex items-center px-4 group/bar transition-all duration-500 glass-card-interactive shadow-lg",
                                                isInProgress && "bg-blue-600/10 border-blue-500/30 animate-pulse-gentle",
                                                isDone ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.05)] opacity-60" : "bg-white/5 border-white/10"
                                            )}
                                            style={{ 
                                                marginLeft: `${safeStart * 48 + 8}px`, 
                                                width: `${duration * 48 - 16}px`,
                                                borderWidth: "1px"
                                            }}
                                        >
                                            <div className="flex items-center gap-3 overflow-hidden w-full">
                                                {task.assignees?.length > 0 && (
                                                    <div className="flex -space-x-1.5 shrink-0">
                                                        {task.assignees.slice(0, 2).map((a, i) => (
                                                            <div key={i} className="w-5 h-5 rounded-full bg-white/10 border border-[#0a0c10] text-[8px] flex items-center justify-center font-black text-white/50 accent-glow">
                                                                {a.user.name?.[0] || "U"}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                                <span className={cn(
                                                    "text-[11px] font-bold truncate tracking-tight",
                                                    isDone ? "text-emerald-100/60" : "text-white/80"
                                                )}>
                                                    {task.title}
                                                </span>
                                            </div>
                                            
                                            {/* Bar Reflection Effect */}
                                            <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover/bar:translate-x-full transition-transform duration-1000" />
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </React.Fragment>
                ))
            )}

            {/* Today Indicator Line */}
            <div 
                className="absolute top-0 bottom-0 w-px bg-blue-500/60 z-30 pointer-events-none"
                style={{ 
                  left: `${(days.findIndex(d => isToday(d)) * 48 + 24) + 256}px`, // 256 is sidebar width
                  boxShadow: "0 0 15px rgba(59, 130, 246, 0.4)"
                }}
            >
                <div className="w-4 h-4 rounded-full bg-blue-500 absolute -top-2 -left-[7.5px] accent-glow flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-white shadow-inner" />
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
