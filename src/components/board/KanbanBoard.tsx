"use client"

import React, { useState, useCallback, useMemo, useEffect } from "react"
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardCode,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable"
import { BoardData, ColumnWithTasks, TaskWithAssignees } from "@/types/board"
import { ColumnContainer } from "./ColumnContainer"
import { TaskCard } from "./TaskCard"
import { createPortal } from "react-dom"
import { Plus } from "lucide-react"

interface KanbanBoardProps {
  initialData: BoardData
  projectId: string
  onAddTask?: (columnId: string) => void
  onTaskClick?: (task: TaskWithAssignees) => void
  onDuplicateTask?: (task: TaskWithAssignees) => void
  onUpdateColumns?: (columns: BoardData) => void
}

export function KanbanBoard({ initialData, projectId, onAddTask, onTaskClick, onDuplicateTask, onUpdateColumns }: KanbanBoardProps) {
  const [columns, setColumns] = useState<BoardData>(initialData)
  const [activeColumn, setActiveColumn] = useState<ColumnWithTasks | null>(null)
  const [activeTask, setActiveTask] = useState<TaskWithAssignees | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  // Sync internal state with external updates (like adding a task from a modal)
  useEffect(() => {
    setColumns(initialData)
  }, [initialData])

  const handleAddColumn = async () => {
    const newColumn: ColumnWithTasks = {
      id: `col-${Date.now()}`,
      name: "New Column",
      category: "TO_DO",
      order: columns.length * 1000 + 1000,
      projectId: projectId,
      tasks: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      wipLimit: null,
    }

    // Update local state immediately
    const updated = [...columns, newColumn]
    setColumns(updated)
    onUpdateColumns?.(updated)

    // Attempt to sync with backend
    try {
      await fetch(`/api/projects/${projectId}/columns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newColumn),
      })
    } catch (err) {
      console.warn("Column creation sync failed, staying in local mode.", err)
    }
  }

  const handleRenameColumn = async (id: string, name: string) => {
    const updated = columns.map(col => col.id === id ? { ...col, name } : col)
    setColumns(updated)
    onUpdateColumns?.(updated)

    try {
      await fetch(`/api/columns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      })
    } catch (err) {
      console.warn("Column rename sync failed.", err)
    }
  }

  const handleDeleteColumn = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this column and all its tasks?")) return

    const updated = columns.filter(col => col.id !== id)
    setColumns(updated)
    onUpdateColumns?.(updated)

    try {
      await fetch(`/api/columns/${id}`, { method: "DELETE" })
    } catch (err) {
      console.warn("Column deletion sync failed.", err)
    }
  }

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  )

  const columnIds = useMemo(() => columns.map((col) => col.id), [columns])

  if (!isMounted) return <div className="flex gap-6 h-full pb-8 overflow-x-auto opacity-0" />

  const onDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === "Column") {
      setActiveColumn(event.active.data.current.column)
      return
    }

    if (event.active.data.current?.type === "Task") {
      setActiveTask(event.active.data.current.task)
      return
    }
  }

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    if (activeId === overId) return

    const isActiveTask = active.data.current?.type === "Task"
    const isOverTask = over.data.current?.type === "Task"

    if (!isActiveTask) return

    // Dropping a task over another task
    if (isActiveTask && isOverTask) {
      const activeColumn = columns.find((col) =>
        col.tasks.some((t: TaskWithAssignees) => t.id === activeId)
      )
      const overColumn = columns.find((col) =>
        col.tasks.some((t: TaskWithAssignees) => t.id === overId)
      )

      if (!activeColumn || !overColumn) return

      if (activeColumn.id !== overColumn.id) {
        const activeIndex = activeColumn.tasks.findIndex((t: TaskWithAssignees) => t.id === activeId)
        const overIndex = overColumn.tasks.findIndex((t: TaskWithAssignees) => t.id === overId)

        activeColumn.tasks[activeIndex].columnId = overColumn.id

        const updated = columns.map((col) => {
          if (col.id === activeColumn.id) {
            return {
              ...col,
              tasks: col.tasks.filter((t: TaskWithAssignees) => t.id !== activeId),
            }
          }
          if (col.id === overColumn.id) {
              const newTasks = [...col.tasks]
              newTasks.splice(overIndex, 0, activeColumn.tasks[activeIndex])
              return {
                  ...col,
                  tasks: newTasks
              }
          }
          return col
        })
        
        setColumns(updated)
        onUpdateColumns?.(updated)
      }
    }

    // Dropping a task over a column
    const isOverColumn = over.data.current?.type === "Column"
    if (isActiveTask && isOverColumn) {
      const activeColumn = columns.find((col) =>
        col.tasks.some((t: TaskWithAssignees) => t.id === activeId)
      )
      const overColumnId = overId as string

      if (!activeColumn || activeColumn.id === overColumnId) return

      const activeIndex = activeColumn.tasks.findIndex((t: TaskWithAssignees) => t.id === activeId)
      activeColumn.tasks[activeIndex].columnId = overColumnId

      const updated = columns.map((col) => {
        if (col.id === activeColumn.id) {
          return {
            ...col,
            tasks: col.tasks.filter((t: TaskWithAssignees) => t.id !== activeId),
          }
        }
        if (col.id === overColumnId) {
          return {
            ...col,
            tasks: [...col.tasks, activeColumn.tasks[activeIndex]],
          }
        }
        return col
      })

      setColumns(updated)
      onUpdateColumns?.(updated)
    }
  }

  const onDragEnd = async (event: DragEndEvent) => {
    setActiveColumn(null)
    setActiveTask(null)

    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    if (activeId === overId) return

    const isActiveColumn = active.data.current?.type === "Column"
    if (isActiveColumn) {
        const activeIndex = columns.findIndex((col) => col.id === activeId)
        const overIndex = columns.findIndex((col) => col.id === overId)
        const updated = arrayMove(columns, activeIndex, overIndex)
        
        setColumns(updated)
        onUpdateColumns?.(updated)
    }
    // Sync task movement to backend
    const isActiveTask = active.data.current?.type === "Task"
    if (isActiveTask) {
        const taskId = activeId as string
        
        // Final source of truth: where is the task now?
        const currentColumn = columns.find(col => col.tasks.some(t => t.id === taskId))
        
        if (currentColumn) {
            try {
                // Ensure parent state is 100% in sync first
                onUpdateColumns?.(columns)

                await fetch(`/api/tasks/${taskId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ columnId: currentColumn.id })
                })
            } catch (err) {
                console.error("Failed to sync task movement", err)
            }
        }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-6 h-full pb-8 overflow-x-auto pr-6 custom-scrollbar scroll-smooth">
        <SortableContext items={columnIds} strategy={horizontalListSortingStrategy}>
          {columns.map((col) => (
            <ColumnContainer 
                key={col.id} 
                column={col} 
                onAddTask={onAddTask}
                onTaskClick={onTaskClick}
                onDuplicateTask={onDuplicateTask}
                onRename={(name) => handleRenameColumn(col.id, name)}
                onDelete={() => handleDeleteColumn(col.id)}
            />
          ))}
        </SortableContext>
        
        {/* Add Column Button */}
        <button 
           onClick={handleAddColumn}
           className="w-96 shrink-0 h-[68px] flex items-center justify-center gap-2 rounded-3xl glass-premium bg-white/5 border border-dashed border-white/10 text-white/40 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all group"
        >
          <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="font-bold uppercase tracking-widest text-xs">Add Column</span>
        </button>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <DragOverlay
            dropAnimation={{
              sideEffects: defaultDropAnimationSideEffects({
                styles: {
                  active: {
                    opacity: "0.5",
                  },
                },
              }),
            }}
          >
            {activeColumn && <ColumnContainer column={activeColumn} isOverlay />}
            {activeTask && <TaskCard task={activeTask} isOverlay />}
          </DragOverlay>,
          document.body
        )}
    </DndContext>
  )
}
