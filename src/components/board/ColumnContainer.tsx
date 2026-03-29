"use client"

import React, { useMemo, useState, useEffect } from "react"
import { useSortable, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { ColumnWithTasks, TaskWithAssignees } from "@/types/board"
import { TaskCard } from "./TaskCard"
import { Plus, MoreVertical, AlertCircle, Circle, PlayCircle, CheckCircle2, Bug, FileText, ChevronRight } from "lucide-react"
import { StatusCategory } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { PortalMenu } from "@/components/ui/PortalMenu"

interface ColumnContainerProps {
  column: ColumnWithTasks
  isOverlay?: boolean
  onAddTask?: (columnId: string) => void
  onTaskClick?: (task: TaskWithAssignees) => void
  onDuplicateTask?: (task: TaskWithAssignees) => void
  onRename?: (name: string) => void
  onDelete?: () => void
}

export function ColumnContainer({ column, isOverlay, onAddTask, onTaskClick, onDuplicateTask, onRename, onDelete }: ColumnContainerProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(column.name)
  const [inputRef, setInputRef] = useState<HTMLInputElement | null>(null)

  const taskIds = useMemo(() => column.tasks.map((t: TaskWithAssignees) => t.id), [column.tasks])

  useEffect(() => {
    if (isEditing && inputRef) {
      inputRef.focus()
      inputRef.select()
    }
  }, [isEditing, inputRef])

  const handleRename = () => {
    if (name.trim() && name !== column.name) {
      onRename?.(name)
    } else {
      setName(column.name)
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleRename()
    if (e.key === "Escape") {
      setName(column.name)
      setIsEditing(false)
    }
  }

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
  })

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  }

  const isOverLimit = column.wipLimit && column.tasks.length > column.wipLimit

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "w-96 shrink-0 min-h-[500px] flex flex-col gap-4 rounded-3xl transition-all duration-300",
        isDragging && "opacity-40",
      )}
    >
      {/* Column Header */}
      <div 
        {...attributes}
        {...listeners}
        className={cn(
          "glass-premium p-4 flex items-center justify-between cursor-grab active:cursor-grabbing",
          isOverLimit && "border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.3)]"
        )}
      >
        <div className="flex items-center gap-3 flex-1 overflow-hidden">
          <div className={cn(
            "w-2 h-2 rounded-full shrink-0",
            column.category === "DONE" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" :
            column.category === "IN_PROGRESS" ? "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]" :
            "bg-white/20"
          )} />
          {isEditing ? (
            <input 
              ref={setInputRef}
              className="bg-white/10 border border-white/10 rounded-lg px-2 py-0.5 text-sm font-bold text-white uppercase tracking-widest outline-none focus:border-blue-500/50 w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={handleRename}
              onKeyDown={handleKeyDown}
            />
          ) : (
            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2 truncate">
              {column.name}
              <span className={cn(
                "px-1.5 py-0.5 rounded-md bg-white/5 text-[10px] text-white/40",
                isOverLimit && "bg-rose-500/10 text-rose-400"
              )}>
                {column.tasks.length}
                {column.wipLimit && ` / ${column.wipLimit}`}
              </span>
            </h3>
          )}
          {isOverLimit && (
              <AlertCircle className="w-4 h-4 text-rose-500 animate-pulse" />
          )}
        </div>
        <PortalMenu 
          trigger={
            <button className="p-1.5 rounded-lg text-white/20 hover:text-white/40 hover:bg-white/5 transition-all">
              <MoreVertical className="w-4 h-4" />
            </button>
          }
        >
          <div className="w-48 py-1">
            <button 
              onClick={() => setIsEditing(true)}
              className="w-full px-4 py-2 text-left text-xs text-white/60 hover:text-white hover:bg-white/5 transition-colors"
            >
              Rename Column
            </button>
            <button className="w-full px-4 py-2 text-left text-xs text-white/60 hover:text-white hover:bg-white/5 transition-colors">WIP Limit: {column.wipLimit || "None"}</button>
            <div className="h-px bg-white/5 my-1" />
            <button 
              onClick={onDelete}
              className="w-full px-4 py-2 text-left text-xs text-rose-400/60 hover:text-rose-400 hover:bg-rose-500/5 transition-colors"
            >
              Delete Column
            </button>
          </div>
        </PortalMenu>
      </div>

      {/* Task List Container */}
      <div className={cn(
        "flex-1 flex flex-col gap-3 p-2 rounded-3xl glass-card border border-white/5 overflow-y-auto custom-scrollbar",
        isOverLimit && "bg-rose-500/10 border-rose-500/10"
      )}>
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {column.tasks.map((task: TaskWithAssignees) => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onClick={() => onTaskClick?.(task)} 
              onDuplicate={() => onDuplicateTask?.(task)} 
            />
          ))}
        </SortableContext>
        
        <button 
           onClick={() => onAddTask?.(column.id)}
           className="w-full h-10 flex items-center justify-center gap-2 rounded-xl group hover:bg-white/5 transition-all text-white/20 hover:text-white/60 border border-dashed border-white/5 hover:border-white/10 mt-auto"
        >
          <Plus className="w-4 h-4 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-medium">Add Task</span>
        </button>
      </div>
    </div>
  )
}
