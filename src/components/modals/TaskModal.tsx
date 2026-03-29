import React, { useState, useEffect } from "react"
import { GlassButton } from "@/components/ui/GlassButton"
import { Priority, IssueType } from "@/lib/constants"
import { History, X, Paperclip, FileText, Image as ImageIcon, Trash2, Loader2, UserPlus, Calendar, Flag, Tag, MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"
import { TaskActivity } from "@/components/tasks/TaskActivity"
import { CommentInput } from "@/components/tasks/CommentInput"

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  task?: {
    id: string
    title: string
    description?: string | null
    priority: Priority
    storyPoints?: number | null
    attachments?: any[]
  }
  onSave: (data: any) => void
  projectId: string
}

export function TaskModal({ isOpen, onClose, task, onSave, projectId }: TaskModalProps) {
  const [title, setTitle] = useState(task?.title || "")
  const [description, setDescription] = useState(task?.description || "")
  const [priority, setPriority] = useState<Priority>(task?.priority || Priority.MEDIUM)
  const [type, setType] = useState<IssueType>("TASK")
  const [epicId, setEpicId] = useState<string | null>(null)
  const [startDate, setStartDate] = useState<string>("")
  const [endDate, setEndDate] = useState<string>("")
  const [storyPoints, setStoryPoints] = useState<number | null>(task?.storyPoints || null)
  
  const [epics, setEpics] = useState<any[]>([])
  const [timeline, setTimeline] = useState<any[]>([])
  const [isLoadingTimeline, setIsLoadingTimeline] = useState(false)
  const [isPostingComment, setIsPostingComment] = useState(false)
  const [attachments, setAttachments] = useState<any[]>(task?.attachments || [])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
        fetchEpics()
        if (task) {
            setTitle(task.title)
            setDescription(task.description || "")
            setPriority(task.priority)
            setStoryPoints(task.storyPoints || 0)
            setAttachments(task.attachments || [])
            fetchTimeline()
        }
    }
  }, [isOpen, task])

  const fetchEpics = async () => {
    try {
        const res = await fetch(`/api/projects/${projectId}/epics`)
        if (res.ok) {
            const data = await res.json()
            setEpics(data)
        }
    } catch (e) {
        console.error("Failed to fetch epics", e)
    }
  }

  // --- Helpers ---
  
  const addLocalActivity = (type: string, description: string) => {
    const newActivity = {
        id: `act-${Date.now()}`,
        type,
        description,
        kind: 'activity' as const,
        createdAt: new Date().toISOString(),
        user: { name: 'You (Demo)', image: null }
    }
    setTimeline(prev => [newActivity, ...prev])
  }

  // --- API / Logic ---

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    // Simulate upload
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const newAttachments = Array.from(files).map(file => ({
        id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        type: file.type,
        size: file.size,
        url: URL.createObjectURL(file)
    }))

    setAttachments(prev => [...prev, ...newAttachments])
    setIsUploading(false)
    
    // Add activity log
    addLocalActivity('FILE_ATTACHED', `attached **${newAttachments.length} file(s)**`)
  }

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id))
  }

  const fetchTimeline = async () => {
    if (!task?.id) return
    setIsLoadingTimeline(true)
    try {
      const res = await fetch(`/api/tasks/${task.id}/timeline`)
      if (res.ok) {
        const data = await res.json()
        setTimeline(data)
      } else {
          throw new Error("API Failed")
      }
    } catch (error) {
      console.warn("Could not fetch real timeline, showing demo history.", error)
      const mockTimeline: any[] = [
        {
            id: 'mock-1',
            type: 'TASK_CREATED',
            description: 'created this task',
            kind: 'activity',
            createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
            user: { name: 'Demo User', image: null }
        },
        {
            id: 'mock-2',
            type: 'PRIORITY_CHANGE',
            description: 'changed priority to **Critical**',
            kind: 'activity',
            createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
            user: { name: 'Aris Tech', image: 'https://i.pravatar.cc/100?u=tech' }
        }
      ]
      setTimeline(mockTimeline)
    } finally {
      setIsLoadingTimeline(false)
    }
  }

  const handlePostComment = async (content: string) => {
    if (!task?.id) return
    setIsPostingComment(true)
    
    const newComment = {
        id: `cmt-${Date.now()}`,
        content,
        kind: 'comment' as const,
        createdAt: new Date().toISOString(),
        user: { name: 'You (Demo)', image: null }
    }

    try {
      const res = await fetch(`/api/tasks/${task.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      })
      if (res.ok) {
        const data = await res.json()
        setTimeline(prev => [{ ...data, kind: 'comment' }, ...prev])
      } else {
        throw new Error("API Failed")
      }
    } catch (error) {
      console.warn("Comment API failed, adding locally for demo.", error)
      setTimeline(prev => [newComment, ...prev])
    } finally {
      setIsPostingComment(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
      <div 
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      <div className="w-full max-w-6xl h-[85vh] bg-[#0f1115] border border-white/10 shadow-[0_0_1px_rgba(255,255,255,0.1),0_20px_50px_rgba(0,0,0,0.5)] relative z-[101] animate-fade-in flex flex-col rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div className="flex items-center gap-4">
               <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 border border-blue-500/20">
                    <Flag className="w-5 h-5" />
               </div>
               <div>
                   <h2 className="text-lg font-bold text-white tracking-tight">{task ? "Edit Task" : "New Task"}</h2>
                   <p className="text-white/30 text-[10px] uppercase tracking-[0.2em] font-bold mt-0.5">Workspace &gt; Project &gt; Task</p>
               </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
             {/* Left Pane: Details */}
             <div className="flex-1 p-8 space-y-8 overflow-y-auto custom-scrollbar border-r border-white/5">
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">Title</label>
                    <input
                        autoFocus
                        className="w-full bg-transparent text-3xl font-bold text-white! placeholder:text-white/20 outline-none tracking-tight"
                        placeholder="Task Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>
                
                <div className="flex flex-wrap gap-3">
                    <select 
                        value={type}
                        onChange={(e) => setType(e.target.value as any)}
                        className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-white outline-none focus:border-blue-500/50"
                    >
                        <option value="TASK" className="bg-[#0a0c10]">Task</option>
                        <option value="BUG" className="bg-[#0a0c10]">Bug</option>
                        <option value="STORY" className="bg-[#0a0c10]">Story</option>
                        <option value="SUBTASK" className="bg-[#0a0c10]">Sub-task</option>
                    </select>

                    <select 
                        value={epicId || ""}
                        onChange={(e) => setEpicId(e.target.value || null)}
                        className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-emerald-400 outline-none focus:border-emerald-500/50"
                    >
                        <option value="" className="bg-[#0a0c10]">No Epic</option>
                        {epics.map(epic => (
                            <option key={epic.id} value={epic.id} className="bg-[#0a0c10]">{epic.name}</option>
                        ))}
                    </select>

                    <div className="flex items-center gap-2 px-3 py-1.5 glass-premium bg-white/5 text-xs text-white/60">
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Assignee</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                         <input 
                            type="date" 
                            value={startDate} 
                            onChange={(e) => setStartDate(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-xl px-2 py-1.5 text-[10px] text-white outline-none" 
                         />
                         <span className="text-white/20">-</span>
                         <input 
                            type="date" 
                            value={endDate} 
                            onChange={(e) => setEndDate(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-xl px-2 py-1.5 text-[10px] text-white outline-none" 
                         />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase">Description</label>
                    <textarea
                    className="w-full h-40 bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder:text-white/20 outline-none focus:border-blue-500/50 transition-all custom-scrollbar"
                    placeholder="Add a detailed description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-white/40 uppercase">Estimation (Story Points)</label>
                    <div className="flex gap-2">
                        {[1, 2, 3, 5, 8].map(sp => (
                        <button
                                key={sp}
                                type="button"
                                onClick={() => setStoryPoints(sp)}
                                className={cn(
                                    "flex-1 py-2 rounded-lg text-sm font-bold transition-all border",
                                    storyPoints === sp 
                                        ? "bg-blue-500/20 border-blue-500 text-blue-400 shadow-lg shadow-blue-500/10" 
                                        : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"
                                )}
                        >
                            {sp}
                        </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => setStoryPoints(null)}
                            className={cn(
                                "px-4 py-2 rounded-lg text-xs font-bold transition-all border",
                                storyPoints === null 
                                    ? "bg-white/10 border-white/20 text-white" 
                                    : "bg-white/5 border-white/5 text-white/20 hover:bg-white/10"
                            )}
                        >
                            None
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-white/40 uppercase">Priority</label>
                        <select 
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white outline-none"
                            value={priority}
                            onChange={(e) => setPriority(e.target.value as Priority)}
                        >
                            <option value={Priority.LOW} className="bg-[#0a0c10]">Low</option>
                            <option value={Priority.MEDIUM} className="bg-[#0a0c10]">Medium</option>
                            <option value={Priority.HIGH} className="bg-[#0a0c10]">High</option>
                            <option value={Priority.CRITICAL} className="bg-[#0a0c10]">Critical</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-white/40 uppercase">Attachments</label>
                        
                        <input 
                            type="file" 
                            multiple 
                            className="hidden" 
                            ref={fileInputRef}
                            onChange={handleFileChange}
                        />

                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className={cn(
                                "w-full h-[46px] flex items-center gap-2 bg-white/5 border border-dashed border-white/10 rounded-xl px-4 text-white/40 hover:text-white hover:border-white/20 cursor-pointer transition-all",
                                isUploading && "opacity-50 pointer-events-none"
                            )}
                        >
                            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-4 h-4" />}
                            <span className="text-sm">{isUploading ? "Uploading..." : "Attach files..."}</span>
                        </div>

                        {/* Attachment List */}
                        {attachments.length > 0 && (
                            <div className="flex flex-col gap-2 mt-3">
                                {attachments.map((att) => (
                                    <div key={att.id} className="flex items-center justify-between p-2 bg-white/5 border border-white/5 rounded-lg group hover:bg-white/10 transition-all">
                                        <div className="flex items-center gap-3">
                                            {att.type?.startsWith('image/') ? (
                                                <ImageIcon className="w-4 h-4 text-blue-400" />
                                            ) : (
                                                <FileText className="w-4 h-4 text-white/40" />
                                            )}
                                            <div className="flex flex-col">
                                                <span className="text-xs font-medium text-white/80 truncate max-w-[180px]">{att.name}</span>
                                                <span className="text-[10px] text-white/20">{(att.size / 1024).toFixed(1)} KB</span>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => removeAttachment(att.id)}
                                            className="p-1.5 text-white/20 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
             </div>

             {/* Right Pane: Timeline */}
             <div className="w-[380px] flex flex-col bg-white/1">
                <div className="p-4 border-b border-white/5 flex items-center gap-2 bg-white/2">
                    <History className="w-4 h-4 text-white/40" />
                    <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Task History</span>
                </div>
                
                <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                    <TaskActivity timeline={timeline} />
                </div>

                <CommentInput onSendMessage={handlePostComment} isSubmitting={isPostingComment} />
             </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-white/5 bg-[#0f1115]">
             <button onClick={onClose} className="px-6 py-2 text-sm text-white/40 hover:text-white transition-colors">Cancel</button>
             <GlassButton onClick={() => onSave({ title, description, priority, storyPoints, type, epicId, startDate, endDate })} className="px-8 flex-none">
                {task ? "Save Changes" : "Create Task"}
             </GlassButton>
        </div>
      </div>
    </div>
  )
}
