"use client"

import React, { useState, useEffect } from "react"
import { Bell, Check, AtSign, UserPlus, AlertCircle, Trash2, X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"

type NotificationType = 'ASSIGNED' | 'MENTIONED' | 'DUE_SOON' | 'PROJECT_INVITE' | 'TASK_DONE'

interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  link?: string
  read: boolean
  createdAt: string
}

interface NotificationPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications')
      if (res.ok) {
        const data = await res.json()
        setNotifications(data)
        setUnreadCount(data.filter((n: Notification) => !n.read).length)
      }
    } catch (err) {
      console.warn("Failed to fetch notifications:", err)
    }
  }

  useEffect(() => {
    if (isOpen) {
        fetchNotifications()
    }
  }, [isOpen])

  const markAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, read: true })
      })
    } catch (err) { console.error(err) }
  }

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    try {
      await fetch('/api/notifications', { 
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: true })
      })
    } catch (err) { console.error(err) }
  }

  const clearAll = async () => {
    setNotifications([])
    try {
      await fetch('/api/notifications', { method: 'DELETE' })
    } catch (err) { console.error(err) }
  }

  const getIcon = (type: NotificationType) => {
    switch (type) {
        case 'MENTIONED': return <AtSign className="w-4 h-4 text-blue-400" />
        case 'ASSIGNED': return <UserPlus className="w-4 h-4 text-purple-400" />
        case 'TASK_DONE': return <Check className="w-4 h-4 text-emerald-400" />
        case 'DUE_SOON': return <AlertCircle className="w-4 h-4 text-rose-400" />
        default: return <Bell className="w-4 h-4 text-white/40" />
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 bg-black/60 backdrop-blur-sm" 
            onClick={onClose} 
          />
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            className="fixed top-6 right-6 w-96 liquid-glass z-101 overflow-hidden shadow-[0_32px_128px_rgba(0,0,0,0.8)]"
            style={{ borderRadius: '24px' }}
          >
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/5 backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.2em]">Live Activity</h3>
              </div>
              <div className="flex items-center gap-4">
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-[10px] font-bold text-blue-400 hover:text-blue-300">Mark all</button>
                )}
                <button onClick={clearAll} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-white/20 hover:text-rose-400 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 text-white/20 hover:text-white transition-all">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-[500px] overflow-y-auto custom-scrollbar p-3 space-y-2">
              {notifications.length > 0 ? (
                notifications.map((n) => (
                  <div 
                    key={n.id}
                    onClick={() => markAsRead(n.id)}
                    className={cn(
                        "p-4 rounded-2xl transition-all cursor-pointer group flex gap-4",
                        n.read ? "opacity-40 hover:opacity-100" : "bg-white/5 border border-white/5 shadow-md hover:bg-white/[0.07]"
                    )}
                  >
                    <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border",
                        n.read ? "bg-white/5 border-white/5" : "bg-white/10 border-white/10 accent-glow"
                    )}>
                        {getIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest leading-none">{n.title}</span>
                            <span className="text-[10px] text-white/10 whitespace-nowrap">{formatDistanceToNow(new Date(n.createdAt))} ago</span>
                        </div>
                        <p className="text-xs text-white/60 leading-relaxed mt-1.5 line-clamp-2" dangerouslySetInnerHTML={{ __html: n.message.replace(/\*\*(.*?)\*\*/g, '<b class="text-white">$1</b>') }} />
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-16 flex flex-col items-center justify-center gap-3 text-white/20">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                    <Bell className="w-8 h-8 opacity-20" />
                  </div>
                  <span className="text-xs font-medium italic">No recent activity found.</span>
                </div>
              )}
            </div>

            <div className="bg-white/5 border border-white/5 p-6 rounded-3xl hover:bg-white/10 transition-colors">
               <button className="text-[10px] font-bold text-white/20 hover:text-white transition-colors uppercase tracking-[0.2em]">All Notifications</button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
