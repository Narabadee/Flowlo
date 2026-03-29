import React from "react"
import { TaskWithAssignees } from "@/types/board"
import { Priority, IssueType } from "@/lib/constants"
import { 
  Bug, 
  CheckCircle2, 
  FileText, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  MinusCircle, 
  MoreHorizontal,
  ChevronRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import { PortalMenu } from "@/components/ui/PortalMenu"

interface WorkItemsViewProps {
  tasks: TaskWithAssignees[]
  loading?: boolean
  onTaskClick?: (task: TaskWithAssignees) => void
  onDuplicateTask?: (task: TaskWithAssignees) => void
  onDeleteTask?: (taskId: string) => void
}

export function WorkItemsView({ tasks, loading, onTaskClick, onDuplicateTask, onDeleteTask }: WorkItemsViewProps) {
  const getIssueIcon = (type: IssueType) => {
    switch (type) {
      case "BUG": return <Bug className="w-4 h-4 text-rose-400" />
      case "STORY": return <FileText className="w-4 h-4 text-emerald-400" />
      case "TASK": return <CheckCircle2 className="w-4 h-4 text-blue-400" />
      case "SUBTASK": return <ChevronRight className="w-4 h-4 text-teal-400" />
      default: return <CheckCircle2 className="w-4 h-4 text-blue-400" />
    }
  }

  const getPriorityIcon = (priority: Priority) => {
    switch (priority) {
      case "CRITICAL": return <ArrowUpCircle className="w-4 h-4 text-rose-500 fill-rose-500/10" />
      case "HIGH": return <ArrowUpCircle className="w-4 h-4 text-orange-500" />
      case "MEDIUM": return <MinusCircle className="w-4 h-4 text-blue-500" />
      case "LOW": return <ArrowDownCircle className="w-4 h-4 text-white/20" />
    }
  }

  if (loading) return <div className="p-8 text-white/20">Loading issues...</div>

  return (
    <div className="w-full liquid-glass rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-white/5 border-b border-white/5">
            <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-widest">Type</th>
            <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-widest">Key</th>
            <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-widest">Summary</th>
            <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-widest text-center">Assignee</th>
            <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-widest text-center">Priority</th>
            <th className="px-6 py-4 text-[10px] font-black text-white/30 uppercase tracking-widest text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {tasks.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center text-white/20 italic text-sm">
                No issues found. Create your first task to see it here.
              </td>
            </tr>
          ) : (
            tasks.map((task) => (
              <tr 
                key={task.id} 
                className="group hover:bg-white-[0.03] transition-colors cursor-pointer"
                onClick={() => onTaskClick?.(task)}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 border border-white/5 group-hover:bg-white/10 transition-colors">
                    {getIssueIcon(task.type as IssueType)}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-bold text-white/40 tracking-wider group-hover:text-blue-400 transition-colors">
                    {task.key || "NO-KEY"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-bold text-white/80 group-hover:text-white transition-colors">
                    {task.title}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center items-center">
                    {task.assignees?.length > 0 ? (
                      <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-bold text-white border-2 border-[#0a0c10]">
                        {task.assignees[0].userId[0].toUpperCase()}
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-white/5 border border-dashed border-white/10 flex items-center justify-center text-[8px] font-black text-white/10 italic">
                        ?
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center items-center">
                    {getPriorityIcon(task.priority as Priority)}
                  </div>
                </td>
                <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                  <PortalMenu 
                    trigger={
                      <button className="p-2 hover:bg-white/5 rounded-lg text-white/20 hover:text-white transition-all">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    }
                  >
                    <div className="w-40 py-1">
                      <button 
                        onClick={() => onTaskClick?.(task)}
                        className="w-full px-4 py-2 text-left text-xs text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        Edit Task
                      </button>
                      <button 
                        onClick={() => onDuplicateTask?.(task)}
                        className="w-full px-4 py-2 text-left text-xs text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        Duplicate
                      </button>
                      <div className="h-px bg-white/5 my-1" />
                      <button 
                        onClick={() => onDeleteTask?.(task.id)}
                        className="w-full px-4 py-2 text-left text-xs text-rose-400/60 hover:text-rose-400 hover:bg-rose-500/5 transition-colors"
                      >
                        Delete Task
                      </button>
                    </div>
                  </PortalMenu>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
