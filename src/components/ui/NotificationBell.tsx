"use client"

import React, { useState, useEffect } from "react"
import { Bell, Check, AtSign, UserPlus, AlertCircle, Trash2 } from "lucide-react"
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

export function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchUnreadCount = async () => {
    try {
      const res = await fetch('/api/notifications')
      if (res.ok) {
        const data = await res.json()
        setUnreadCount(data.filter((n: any) => !n.read).length)
      }
    } catch (err) {
      console.warn("Failed to fetch unread count:", err)
    }
  }

  useEffect(() => {
    fetchUnreadCount()
    const interval = setInterval(fetchUnreadCount, 30000)
    return () => clearInterval(interval)
  }, [])

  const toggleNotifications = () => {
    window.dispatchEvent(new CustomEvent('flowlo-open-notifications'))
  }

  return (
    <div className="relative">
      <button 
        type="button"
        onClick={toggleNotifications}
        className="p-2.5 rounded-xl transition-all relative group text-white/40 hover:text-white hover:bg-white/5"
      >
        <Bell className="w-5 h-5 transition-transform group-hover:rotate-12" />
        {unreadCount > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#0a0c10] animate-pulse" />
        )}
      </button>
    </div>
  )
}
