"use client"

import React from "react"
import { MessageSquare, ArrowRight, User, Paperclip, AlertCircle, UserPlus, CheckCircle2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { cn } from "@/lib/utils"

interface ActivityItem {
  id: string
  type: string
  description: string
  kind: 'comment' | 'activity'
  content?: string
  createdAt: string
  user: {
    name: string | null
    image: string | null
  }
}

interface TaskActivityProps {
  timeline: ActivityItem[]
}

export function TaskActivity({ timeline }: TaskActivityProps) {
  if (timeline.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-white/20">
        <MessageSquare className="w-8 h-8 mb-3 opacity-20" />
        <p className="text-sm">No activity yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {timeline.map((item) => (
        <div key={item.id} className="flex gap-4 group">
          <div className="flex-none">
             {item.user.image ? (
                 <img src={item.user.image} alt="" className="w-8 h-8 rounded-full border border-white/10" />
             ) : (
                 <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40">
                    <User className="w-4 h-4" />
                 </div>
             )}
          </div>

          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white/80">{item.user.name || "Unknown User"}</span>
              <span className="text-[10px] text-white/30">{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}</span>
            </div>

            {item.kind === 'comment' ? (
              <div className="text-sm text-white/60 bg-white/5 p-3 rounded-xl rounded-tl-none border border-white/5 whitespace-pre-wrap leading-relaxed">
                {item.content?.split(/(@\w+)/g).map((part, i) => 
                  part.startsWith('@') ? (
                    <span key={i} className="text-blue-400 font-bold hover:underline cursor-pointer">{part}</span>
                  ) : part
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 text-xs text-white/40 bg-white/[0.02] py-1.5 px-3 rounded-lg border border-white/5 w-fit">
                {item.type === 'STATUS_CHANGE' && <ArrowRight className="w-3.5 h-3.5 text-blue-500" />}
                {item.type === 'PRIORITY_CHANGE' && <AlertCircle className="w-3.5 h-3.5 text-rose-500" />}
                {item.type === 'ASSIGNED' && <UserPlus className="w-3.5 h-3.5 text-emerald-500" />}
                {item.type === 'FILE_ATTACHED' && <Paperclip className="w-3.5 h-3.5 text-purple-500" />}
                {item.type === 'TASK_CREATED' && <CheckCircle2 className="w-3.5 h-3.5 text-white/40" />}
                <span dangerouslySetInnerHTML={{ __html: item.description }} />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
