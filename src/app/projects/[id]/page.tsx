"use client"

import { use, useState, useEffect } from "react"
import { KanbanBoard } from "@/components/board/KanbanBoard"
import { BacklogView } from "@/components/scrum/BacklogView"
import { WorkItemsView } from "@/components/project/WorkItemsView"
import { TimelineView } from "@/components/project/TimelineView"
import { BoardData } from "@/types/board"
import { TaskModal } from "@/components/modals/TaskModal"
import { Plus, Users, Settings, Filter, Search, MoreHorizontal, LayoutGrid, ListTodo, Calendar } from "lucide-react"
import { GlassButton } from "@/components/ui/GlassButton"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

export default function ProjectPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = use(paramsPromise)
  const [project, setProject] = useState<any>(null)
  const [columns, setColumns] = useState<BoardData | null>(null)
  const [view, setView] = useState<"board" | "backlog" | "timeline" | "list">("board")
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null)
  const [selectedTask, setSelectedTask] = useState<any>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const [projRes, colsRes] = await Promise.all([
            fetch(`/api/projects/${params.id}`),
            fetch(`/api/projects/${params.id}/columns`)
        ])
        
        if (projRes.ok && colsRes.ok) {
            const projJson = await projRes.json()
            const colsJson = await colsRes.json()
            setProject(projJson)
            setColumns(colsJson)
        }
      } catch (err) {
        console.error("Failed to fetch project data:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [params.id])

  const handleSaveTask = async (taskData: any) => {
    try {
      const isEdit = !!selectedTask
      const url = isEdit ? `/api/tasks/${selectedTask.id}` : `/api/projects/${params.id}/tasks`
      const method = isEdit ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEdit ? taskData : { ...taskData, columnId: activeColumnId }),
      })
      
      if (res.ok) {
        const savedTask = await res.json()
        setColumns((prev) => {
          if (!prev) return prev
          if (isEdit) {
            // Update existing task
            return prev.map((col) => {
              if (col.id === savedTask.columnId) {
                return { 
                  ...col, 
                  tasks: col.tasks.map((t: any) => t.id === savedTask.id ? { ...t, ...savedTask } : t) 
                }
              }
              return col
            })
          } else {
            // Add new task
            return prev.map((col) => {
              if (col.id === activeColumnId) {
                return { ...col, tasks: [...col.tasks, savedTask] }
              }
              return col
            })
          }
        })
        setIsModalOpen(false)
        setSelectedTask(null)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleTaskClick = (task: any) => {
    setSelectedTask(task)
    setIsModalOpen(true)
  }

  const handleDuplicateTask = async (task: any) => {
    try {
      const res = await fetch(`/api/projects/${params.id}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${task.title} (Copy)`,
          description: task.description,
          priority: task.priority,
          type: task.type,
          columnId: task.columnId,
          epicId: task.epicId,
          storyPoints: task.storyPoints,
        }),
      })

      if (res.ok) {
        const newTask = await res.json()
        setColumns((prev) => {
          if (!prev) return prev
          return prev.map((col) => {
            if (col.id === task.columnId) {
              return { ...col, tasks: [...col.tasks, newTask] }
            }
            return col
          })
        })
      }
    } catch (err) {
      console.error("Duplicate task error:", err)
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      })

      if (res.ok) {
        setColumns((prev) => {
          if (!prev) return prev
          return prev.map((col) => {
            return { ...col, tasks: col.tasks.filter((t: any) => t.id !== taskId) }
          })
        })
      }
    } catch (err) {
      console.error("Delete task error:", err)
    }
  }

  const handleUpdateColumns = (updated: BoardData) => {
    setColumns(updated)
  }

  const handleAddTask = (columnId: string) => {
    setSelectedTask(null)
    setActiveColumnId(columnId)
    setIsModalOpen(true)
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!project || !columns) return <div className="text-white/40 p-8">Project not found or loading error.</div>

  const allTasks = columns.flatMap(col => col.tasks)

  const members = project.workspace?.members || []
  const initials = project.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-8">
      {/* Board Header */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-linear-to-br from-blue-600 to-blue-400 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20 shrink-0">
                  <div className="font-bold">{initials}</div>
               </div>
               <div>
                  <h1 className="text-3xl font-bold text-white tracking-tight">{project.name}</h1>
                  <p className="text-white/40 text-sm mt-1 flex items-center gap-2">
                     <span className={cn("w-2 h-2 rounded-full", project.type === "SCRUM" ? "bg-purple-500" : "bg-emerald-500")} />
                     {project.type === "SCRUM" ? "Scrum Sprint Board" : "Kanban Management Board"} • Created {formatDistanceToNow(new Date(project.createdAt))} ago
                  </p>
               </div>
            </div>

            <div className="flex items-center gap-3">
               <div className="flex -space-x-3 mr-4">
                    {members.slice(0, 3).map((m: any) => (
                        <div key={m.id} className="w-10 h-10 rounded-full border-2 border-[#0a0c10] bg-white/10 overflow-hidden liquid-glass ring-2 ring-transparent hover:ring-blue-500/50 transition-all cursor-pointer group relative" title={m.user.name}>
                           {m.user.image ? (
                               <img src={m.user.image} alt={m.user.name} className="w-full h-full object-cover" />
                           ) : (
                               <div className="w-full h-full flex items-center justify-center text-[10px] text-white/40 font-bold bg-white/5">
                                   {m.user.name?.[0].toUpperCase() || "?"}
                               </div>
                           )}
                        </div>
                    ))}
                    {members.length > 3 && (
                        <div className="w-10 h-10 rounded-full border-2 border-[#0a0c10] bg-white/5 flex items-center justify-center text-white/40 text-[10px] font-bold hover:bg-white/10 cursor-pointer transition-all">
                            +{members.length - 3}
                        </div>
                    )}
               </div>
               <Link href={`/members?workspace=${project.workspaceId}`}>
                    <GlassButton variant="secondary" className="gap-2 text-xs h-10">
                        <Users className="w-4 h-4" /> Team
                    </GlassButton>
               </Link>
               <Link href={`/settings?project=${project.id}`}>
                    <GlassButton variant="ghost" className="p-2.5 h-10 w-10">
                        <Settings className="w-4 h-4 opacity-40 hover:opacity-100 transition-opacity" />
                    </GlassButton>
               </Link>
            </div>
        </div>

        <div className="flex items-center justify-between border-y border-white/5 py-4">
             <div className="flex items-center gap-4">
                 <div className="flex bg-white/5 p-1 rounded-xl">
                    <button 
                        onClick={() => setView("timeline")}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                            view === "timeline" ? "bg-white/10 text-white shadow-sm" : "text-white/40 hover:text-white/60"
                        )}
                    >
                        <Calendar className="w-4 h-4" /> Timeline
                    </button>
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
                    <button 
                        onClick={() => setView("list")}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                            view === "list" ? "bg-white/10 text-white shadow-sm" : "text-white/40 hover:text-white/60"
                        )}
                    >
                        <Search className="w-4 h-4" /> Issues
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
                 <div className="w-px h-6 bg-white/10" />
                 <button className="flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors">
                    <Filter className="w-4 h-4" />
                    Filters
                 </button>
             </div>
             
             <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-white/20 uppercase tracking-widest mr-2">Group by: Status</span>
                <button className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-all">
                    <MoreHorizontal className="w-5 h-5" />
                </button>
             </div>
        </div>
      </div>

       {/* Main Content Area */}
      <div className="flex-1 overflow-auto custom-scrollbar p-6">
        {view === "timeline" ? (
            <TimelineView tasks={allTasks} />
        ) : view === "board" ? (
            <KanbanBoard 
                initialData={columns} 
                projectId={params.id} 
                onAddTask={handleAddTask}
                onTaskClick={handleTaskClick}
                onDuplicateTask={handleDuplicateTask}
                onUpdateColumns={handleUpdateColumns}
            />
        ) : view === "backlog" ? (
            <BacklogView 
                projectId={params.id}
                onAddTask={() => handleAddTask("")}
            />
        ) : (
            <WorkItemsView 
              tasks={allTasks} 
              onTaskClick={handleTaskClick}
              onDuplicateTask={handleDuplicateTask}
              onDeleteTask={handleDeleteTask}
            />
        )}
      </div>

      <TaskModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedTask(null)
        }}
        projectId={params.id}
        task={selectedTask}
        onSave={handleSaveTask}
      />
    </div>
  )
}
