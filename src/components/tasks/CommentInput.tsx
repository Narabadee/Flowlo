"use client"

import React, { useState } from "react"
import { Send, Image, Link } from "lucide-react"
import { cn } from "@/lib/utils"

interface CommentInputProps {
  onSendMessage: (message: string) => void
  isSubmitting?: boolean
}

export function CommentInput({ onSendMessage, isSubmitting }: CommentInputProps) {
  const [message, setMessage] = useState("")

  const handleSend = () => {
    if (!message.trim() || isSubmitting) return
    onSendMessage(message)
    setMessage("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="bg-[#0f1115] border-t border-white/5 p-4 rounded-b-3xl">
      <div className="relative group">
        <textarea
          rows={1}
          placeholder="Add a comment..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pr-32 text-sm text-white focus:border-blue-500/50 outline-none transition-all resize-none custom-scrollbar"
        />
        
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-3">
             <button className="p-1.5 hover:bg-white/5 rounded-lg text-white/20 hover:text-white/40 transition-all">
                <Image className="w-4 h-4" />
             </button>
             <button className="p-1.5 hover:bg-white/5 rounded-lg text-white/20 hover:text-white/40 transition-all">
                <Link className="w-4 h-4" />
             </button>
             <button 
                onClick={handleSend}
                disabled={!message.trim() || isSubmitting}
                className={cn(
                    "p-2 rounded-xl transition-all",
                    message.trim() && !isSubmitting 
                        ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20" 
                        : "bg-white/5 text-white/20"
                )}
             >
                <Send className="w-4 h-4" />
             </button>
        </div>
      </div>
    </div>
  )
}
