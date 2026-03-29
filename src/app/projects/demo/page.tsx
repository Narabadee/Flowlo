"use client"

import React, { useState, useEffect, useMemo } from "react"
import { KanbanBoard } from "@/components/board/KanbanBoard"
import { BacklogView } from "@/components/scrum/BacklogView"
import { BoardData, TaskWithAssignees, SprintWithTasks } from "@/types/board"
import { TaskModal } from "@/components/modals/TaskModal"
import { Plus, Users, Settings, Filter, Search, MoreHorizontal, LayoutGrid, ListTodo, Calendar, ChevronDown, ChevronRight, Info } from "lucide-react"
import { GlassButton } from "@/components/ui/GlassButton"
import { cn } from "@/lib/utils"

// MOCK DATA for Phase 3 Demo
const MOCK_BOARD_DATA: BoardData = [
  {
    id: "col-1",
    name: "To Do",
    order: 1000,
    wipLimit: 5,
    projectId: "demo",
    createdAt: new Date(),
    updatedAt: new Date(),
    tasks: []
  },
  {
    id: "col-2",
    name: "In Progress",
    order: 2000,
    wipLimit: 3,
    projectId: "demo",
    createdAt: new Date(),
    updatedAt: new Date(),
    tasks: [
      {
        id: "task-3",
        title: "Sprint Planning UI",
        description: "Implement the drag-and-drop backlog interface.",
        priority: "CRITICAL" as any,
        order: 1000,
        columnId: "col-2",
        projectId: "demo",
        creatorId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
        assignees: [],
        storyPoints: null,
        sprintId: null,
      }
    ]
  },
  {
     id: "col-3",
     name: "Done",
     order: 3000,
     wipLimit: null,
     projectId: "demo",
     createdAt: new Date(),
     updatedAt: new Date(),
     tasks: []
  }
]

const MOCK_BACKLOG: TaskWithAssignees[] = [
  {
    id: "task-4",
    title: "Velocity Charts",
    description: "Display sprint performance metrics.",
    priority: "MEDIUM" as any,
    order: 1000,
    columnId: "col-1",
    projectId: "demo",
    creatorId: "user-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    assignees: [],
    storyPoints: 5,
    sprintId: null,
  },
  {
    id: "task-5",
    title: "Activity Log refinement",
    description: "Ensure all sprint transitions are logged.",
    priority: "LOW" as any,
    order: 2000,
    columnId: "col-1",
    projectId: "demo",
    creatorId: "user-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    assignees: [],
    storyPoints: 2,
    sprintId: null,
  }
]

const MOCK_SPRINTS: SprintWithTasks[] = [
  {
    id: "sprint-1",
    name: "Sprint 1: Core Scrum",
    status: "ACTIVE" as any,
    startDate: new Date(),
    endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    projectId: "demo",
    createdAt: new Date(),
    updatedAt: new Date(),
    tasks: [
        {
            id: "task-3",
            title: "Sprint Planning UI",
            description: "Implement the drag-and-drop backlog interface.",
            priority: "CRITICAL" as any,
            order: 1000,
            columnId: "col-2",
            projectId: "demo",
            creatorId: "user-1",
            createdAt: new Date(),
            updatedAt: new Date(),
            assignees: [],
            storyPoints: null,
            sprintId: "sprint-1",
        }
    ]
  }
]

export default function DemoProjectPage() {
  const [boardData, setBoardData] = useState<BoardData>(MOCK_BOARD_DATA)
  const [backlog, setBacklog] = useState<TaskWithAssignees[]>(MOCK_BACKLOG)
  const [sprints, setSprints] = useState<SprintWithTasks[]>(MOCK_SPRINTS)
  const [view, setView] = useState<"board" | "backlog">("board")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<TaskWithAssignees | null>(null)
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // Fetch real data from Project API (if exists)
  useEffect(() => {
    async function fetchData() {
       try {
          const res = await fetch('/api/projects/demo/columns')
          if (res.ok) {
             const data = await res.json()
             if (data && data.length > 0) {
                setBoardData(data)
             }
          }
       } catch (err) {
          console.warn("Could not fetch real board data, staying in demo mode.", err)
       }
    }
    fetchData()
  }, [])
  const [expandedSprints, setExpandedSprints] = useState<Record<string, boolean>>({"sprint-1": true})

  const handleTaskClick = (task: TaskWithAssignees) => {
    setSelectedTask(task)
    setIsModalOpen(true)
  }

  const handleAddTask = (columnId: string) => {
    setSelectedTask(null)
    setActiveColumnId(columnId)
    setIsModalOpen(true)
  }

  const handleSaveTask = async (taskData: any) => {
    setLoading(true)
    const isEdit = !!selectedTask
    
    try {
        const method = isEdit ? "PATCH" : "POST"
        const url = isEdit ? `/api/tasks/${selectedTask.id}` : "/api/tasks"
        
        // Sync with Backend
        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ...taskData,
                columnId: activeColumnId || (isEdit ? selectedTask.columnId : boardData[0]?.id),
                projectId: "demo",
            })
        })

        if (!res.ok) {
           console.warn("API Save Failed (Running in Demo Mode Fallback)")
        } else {
           const savedTask = await res.json()
           // Update Local State with synced task
           if (isEdit) {
               setBoardData(prev => prev.map(col => ({
                   ...col,
                   tasks: col.tasks.map(t => t.id === savedTask.id ? { ...t, ...savedTask, assignees: t.assignees } : t)
               })))
           }
        }
    } catch (err) {
        console.error("Persistence error:", err)
    }

    // Local-only Fallback/UI Update (Always runs for demo feedback)
    const newTask: TaskWithAssignees = {
        id: selectedTask ? selectedTask.id : `task-${Date.now()}`,
        ...taskData,
        columnId: activeColumnId || (selectedTask ? selectedTask.columnId : "col-1"),
        projectId: "demo",
        creatorId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
        assignees: [],
        storyPoints: taskData.storyPoints || null,
        sprintId: null,
    }

    if (selectedTask) {
        setBoardData(prev => prev.map(col => ({
            ...col,
            tasks: col.tasks.map(t => t.id === selectedTask.id ? { ...t, ...taskData } : t)
        })))
    } else {
        if (activeColumnId) {
            setBoardData(prev => prev.map(col => {
                if (col.id === activeColumnId) {
                    return { ...col, tasks: [...col.tasks, newTask] }
                }
                return col
            }))
        } else {
            setBacklog(prev => [...prev, newTask])
        }
    }
    
    setIsModalOpen(false)
    setSelectedTask(null)
    setLoading(false)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-8">
      {/* Board Header */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-linear-to-br from-blue-600 to-blue-400 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                  <div className="font-bold">FL</div>
               </div>
               <div>
                  <h1 className="text-3xl font-bold text-white tracking-tight">Flowlo Core (Demo)</h1>
                  <p className="text-white/40 text-sm mt-1 flex items-center gap-2">
                     <span className="w-2 h-2 rounded-full bg-emerald-500" />
                     Scrum Project • Phase 3 Active
                  </p>
               </div>
            </div>
            <div className="flex items-center gap-3">
               <GlassButton variant="secondary" className="gap-2">
                  <Users className="w-4 h-4" /> Share
               </GlassButton>
               <GlassButton variant="ghost" className="p-2">
                  <Settings className="w-5 h-5" />
               </GlassButton>
            </div>
        </div>

        <div className="flex items-center justify-between border-y border-white/5 py-4">
             <div className="flex items-center gap-4">
                 <div className="flex bg-white/5 p-1 rounded-xl">
                    <button 
                        onClick={() => setView("board")}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                            view === "board" ? "bg-white/10 text-white shadow-sm" : "text-white/40 hover:text-white/60"
                        )}
                    >
                        <LayoutGrid className="w-4 h-4" /> Board
                    </button>
                    <button 
                        onClick={() => setView("backlog")}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                            view === "backlog" ? "bg-white/10 text-white shadow-sm" : "text-white/40 hover:text-white/60"
                        )}
                    >
                        <ListTodo className="w-4 h-4" /> Backlog
                    </button>
                 </div>
                 <div className="w-px h-6 bg-white/10" />
                 <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                        className="bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/20 outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all w-64"
                        placeholder="Search tasks..." 
                    />
                 </div>
             </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar">
        {view === "board" ? (
            <KanbanBoard 
                initialData={boardData} 
                projectId="demo" 
                onAddTask={handleAddTask}
                onTaskClick={handleTaskClick}
            />
        ) : (
            <div className="flex flex-col gap-8 pb-20">
                {/* Demo Mock Backlog View */}
                <div className="flex flex-col gap-4">
                    {sprints.map((sprint: SprintWithTasks) => (
                        <div key={sprint.id} className="liquid-glass rounded-2xl border border-white/5 overflow-hidden">
                            <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setExpandedSprints(p => ({...p, [sprint.id]: !p[sprint.id]}))}>
                                <div className="flex items-center gap-4">
                                    {expandedSprints[sprint.id] ? <ChevronDown className="w-5 h-5 text-white/20" /> : <ChevronRight className="w-5 h-5 text-white/20" />}
                                    <h3 className="font-semibold text-white/90">{sprint.name}</h3>
                                    <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">ACTIVE</span>
                                    <div className="flex items-center gap-2 text-xs text-white/20">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {sprint.startDate?.toLocaleDateString() || "No Start"} - {sprint.endDate?.toLocaleDateString() || "No End"}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-white/20 mr-2">1 task • 3 SP</span>
                                    <GlassButton variant="ghost" className="p-1 px-2 h-auto text-xs">Complete Sprint</GlassButton>
                                </div>
                            </div>
                            {expandedSprints[sprint.id] && (
                                <div className="p-2 pt-0 flex flex-col gap-1 border-t border-white/5">
                                    {sprint.tasks.map((task: TaskWithAssignees) => (
                                        <div 
                                            key={task.id} 
                                            onClick={() => handleTaskClick(task)}
                                            className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-all group cursor-pointer"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]" />
                                                <span className="text-sm text-white/70">{task.title}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 uppercase tracking-widest">CRITICAL</span>
                                                <div className="w-6 h-6 rounded-full bg-white/5 border border-white/5" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold text-white/90">Backlog</h2>
                            <span className="text-xs text-white/20 bg-white/5 px-2 py-0.5 rounded-full">{backlog.length}</span>
                        </div>
                        <GlassButton onClick={() => handleAddTask("col-1")} className="h-8 px-3 text-xs gap-2">
                            <Plus className="w-3.5 h-3.5" /> New Task
                        </GlassButton>
                    </div>
                    <div className="liquid-glass rounded-2xl border border-white/5 p-2 flex flex-col gap-1">
                        {backlog.map((task: TaskWithAssignees) => (
                            <div 
                                key={task.id} 
                                onClick={() => handleTaskClick(task)}
                                className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-all group cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex flex-col gap-1 items-center justify-center opacity-20">
                                        <div className="w-1 h-1 rounded-full bg-white" />
                                        <div className="w-1 h-1 rounded-full bg-white" />
                                        <div className="w-1 h-1 rounded-full bg-white" />
                                    </div>
                                    <div className={cn("w-2 h-2 rounded-full", task.priority === "HIGH" ? "bg-orange-500" : "bg-blue-500")} />
                                    <span className="text-sm text-white/70">{task.title}</span>
                                </div>
                                <div className="flex items-center gap-6">
                                    <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">{task.storyPoints} SP</span>
                                    <div className="w-6 h-6 rounded-full bg-white/5 border border-white/5" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}
      </div>

      <TaskModal 
        isOpen={isModalOpen}
        onClose={() => {
            setIsModalOpen(false)
            setSelectedTask(null)
        }}
        task={selectedTask || undefined}
        onSave={handleSaveTask}
      />
    </div>
  )
}
