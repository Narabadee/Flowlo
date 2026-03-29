"use client"

import React, { useState } from "react"
import { Bell, Mail, Smartphone, Shield, Zap, Check } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export default function NotificationSettingsPage() {
  const [settings, setSettings] = useState({
    emailAssignments: true,
    emailMentions: true,
    emailStatus: false,
    appAssignments: true,
    appMentions: true,
    appStatus: true,
  })

  const toggle = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const sections = [
    {
      title: "Email Notifications",
      icon: <Mail className="w-4 h-4" />,
      description: "Receive updates directly in your inbox.",
      items: [
        { id: "emailAssignments", label: "Task Assignments", desc: "When someone assigns a task to you" },
        { id: "emailMentions", label: "Mentions", desc: "When someone mentions you in a comment" },
        { id: "emailStatus", label: "Status Changes", desc: "When a task you follow changes status" },
      ]
    },
    {
      title: "In-App Alerts",
      icon: <Bell className="w-4 h-4" />,
      description: "Get real-time updates while using Flowlo.",
      items: [
        { id: "appAssignments", label: "Task Assignments", desc: "Visual alerts for new work" },
        { id: "appMentions", label: "Mentions", desc: "Real-time comment notifications" },
        { id: "appStatus", label: "Status Changes", desc: "Column transitions and progress" },
      ]
    }
  ]

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-white tracking-tight">Notification Settings</h1>
        <p className="text-white/40 mt-2">Manage how and when you want to be notified of activity.</p>
      </div>

      <div className="space-y-8">
        {sections.map((section, idx) => (
          <motion.div 
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-premium overflow-hidden"
          >
            <div className="p-6 border-b border-white/5 bg-white/5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                {section.icon}
              </div>
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">{section.title}</h2>
                <p className="text-xs text-white/40">{section.description}</p>
              </div>
            </div>

            <div className="divide-y divide-white/5">
              {section.items.map((item) => (
                <div key={item.id} className="p-6 flex items-center justify-between group hover:bg-white/2 transition-colors">
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">{item.label}</h3>
                    <p className="text-xs text-white/20">{item.desc}</p>
                  </div>
                  
                  <button 
                    onClick={() => toggle(item.id as keyof typeof settings)}
                    className={cn(
                        "w-12 h-6 rounded-full transition-all relative p-1",
                        settings[item.id as keyof typeof settings] ? "bg-blue-600" : "bg-white/10"
                    )}
                  >
                    <motion.div 
                        animate={{ x: settings[item.id as keyof typeof settings] ? 24 : 0 }}
                        className="w-4 h-4 bg-white rounded-full shadow-lg"
                    />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        ))}

        <div className="flex items-center justify-end gap-4 pt-4">
            <button className="px-6 py-2 text-sm font-medium text-white/40 hover:text-white transition-colors">Reset Defaults</button>
            <button className="px-8 py-2 bg-white text-black rounded-xl text-sm font-bold hover:bg-white/90 transition-all flex items-center gap-2">
                <Check className="w-4 h-4" />
                Save Preferences
            </button>
        </div>
      </div>
    </div>
  )
}
