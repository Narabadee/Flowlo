"use client"

import React, { useState } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { TaskWithAssignees } from "@/types/board"
import { Priority, IssueType } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { MoreHorizontal, GripVertical, Bug, FileText, CheckCircle2 } from "lucide-react"
import { PortalMenu } from "@/components/ui/PortalMenu"

interface TaskCardProps {
  task: TaskWithAssignees
  isOverlay?: boolean
  onClick?: () => void
  onDuplicate?: () => void
}

export function TaskCard({ task, isOverlay, onClick, onDuplicate }: TaskCardProps) {

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  })

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  }

  const priorityColors = {
    [Priority.LOW]: "bg-blue-500/20 text-blue-400 border-blue-500/20",
    [Priority.MEDIUM]: "bg-emerald-500/20 text-emerald-400 border-emerald-500/20",
    [Priority.HIGH]: "bg-orange-500/20 text-orange-400 border-orange-500/20",
    [Priority.CRITICAL]: "bg-rose-500/20 text-rose-400 border-rose-500/20",
  }

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="opacity-30 glass-card p-4 min-h-[100px] border-2 border-dashed border-white/20 rounded-xl"
      />
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      className={cn(
        "glass-premium glass-refraction light-sweep-trigger p-4 flex flex-col gap-3 group transition-all duration-300",
        !isOverlay && "hover:border-white/10 hover:bg-white/5 cursor-pointer",
        isDragging && "opacity-40 scale-95",
        isOverlay && "scale-105 shadow-2xl z-50 border-blue-500/50 cursor-grabbing"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div 
            {...attributes} 
            {...listeners} 
            onClick={(e) => e.stopPropagation()}
            className="p-1 hover:bg-white/10 rounded cursor-grab active:cursor-grabbing text-white/20 group-hover:text-white/40 transition-colors"
          >
            <GripVertical className="w-4 h-4" />
          </div>
          <span className={cn(
            "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
            priorityColors[task.priority as keyof typeof priorityColors] ?? "bg-white/10 text-white/40 border-white/10"
          )}>
            {task.priority}
          </span>
        </div>
        <PortalMenu 
          trigger={
            <button className="p-1.5 rounded-lg text-white/20 hover:text-white/40 hover:bg-white/5 transition-all">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          }
        >
          <div className="w-40 py-1">
            <button 
              onClick={(e) => { e.stopPropagation(); onClick?.(); }}
              className="w-full px-4 py-2 text-left text-xs text-white/60 hover:text-white hover:bg-white/5 transition-colors"
            >
              Edit Task
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDuplicate?.(); }}
              className="w-full px-4 py-2 text-left text-xs text-white/60 hover:text-white hover:bg-white/5 transition-colors"
            >
              Duplicate
            </button>
            <div className="h-px bg-white/5 my-1" />
            <button className="w-full px-4 py-2 text-left text-xs text-rose-400/60 hover:text-rose-400 hover:bg-rose-500/5 transition-colors">Delete Task</button>
          </div>
        </PortalMenu>
      </div>

      <h4 className="text-sm font-semibold text-white leading-tight">
        {task.title}
      </h4>

      <div className="flex items-center gap-2">
        {task.type === "BUG" ? <Bug className="w-3.5 h-3.5 text-rose-400" /> : 
         task.type === "STORY" ? <FileText className="w-3.5 h-3.5 text-emerald-400" /> : 
         <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
        <span className="text-[10px] font-bold text-white/20 tracking-wider">
            {task.key || "TASK"}
        </span>
      </div>

      {task.description && (
        <p className="text-xs text-white/40 line-clamp-1">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between mt-1">
        <div className="flex -space-x-2">
          {(task.assignees ?? []).map((a) => (
            <div 
              key={a.userId} 
              className="w-6 h-6 rounded-full border border-[#0a0c10] bg-white/10 flex items-center justify-center text-[10px] text-white/80"
            >
              U
            </div>
          ))}
        </div>
        <div className="text-[10px] text-white/20">
          Dec 24
        </div>
      </div>
    </div>
  )
}
