"use client"

import { useState } from "react"
import { Palette, Sun, Moon, Laptop, Layout, Type, Check } from "lucide-react"
import { motion } from "framer-motion"

const themes = [
  { id: "light", icon: Sun, label: "Light", desc: "Clean & Bright" },
  { id: "dark", icon: Moon, label: "Dark", desc: "Classic Midnight" },
  { id: "system", icon: Laptop, label: "System", desc: "Adaptive Mode" },
]

const accents = [
  { id: "blue", color: "bg-blue-500", label: "Flow Blue" },
  { id: "purple", color: "bg-purple-500", label: "Deep Purple" },
  { id: "emerald", color: "bg-emerald-500", label: "Seafoam Green" },
  { id: "rose", color: "bg-rose-500", label: "Rose Petal" },
]

export default function AppearancePage() {
  const [selectedTheme, setSelectedTheme] = useState("dark")
  const [selectedAccent, setSelectedAccent] = useState("blue")

  return (
    <div className="max-w-3xl mx-auto py-12 px-6 space-y-12">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Appearance</h1>
        <p className="text-white/40 mt-1">Customize how Flowlo looks and feels on your device.</p>
      </div>

      {/* Theme Selection */}
      <section className="space-y-4">
        <h3 className="text-xs font-black text-white/20 uppercase tracking-[0.2em] px-1">Theme Mode</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {themes.map((theme) => {
            const Icon = theme.icon
            const isActive = selectedTheme === theme.id
            return (
              <button
                key={theme.id}
                onClick={() => setSelectedTheme(theme.id)}
                className={`glass-premium p-6 flex flex-col gap-4 text-left transition-all group ${
                  isActive ? "border-blue-500/50 bg-blue-600/5" : "hover:bg-white/5"
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                  isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "bg-white/5 text-white/40 group-hover:text-white"
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className={`text-sm font-bold ${isActive ? "text-white" : "text-white/60 group-hover:text-white"}`}>
                    {theme.label}
                  </p>
                  <p className="text-xs text-white/20">{theme.desc}</p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Color Accent */}
      <section className="space-y-4">
        <h3 className="text-xs font-black text-white/20 uppercase tracking-[0.2em] px-1">Color Accent</h3>
        <div className="glass-premium p-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
           {accents.map((accent) => (
               <button
                  key={accent.id}
                  onClick={() => setSelectedAccent(accent.id)}
                  className={`flex flex-col items-center gap-3 p-4 rounded-2xl transition-all ${
                     selectedAccent === accent.id ? "bg-white/10 ring-2 ring-white/10" : "hover:bg-white/5"
                  }`}
               >
                   <div className={`w-10 h-10 rounded-full ${accent.color} flex items-center justify-center shadow-lg shadow-black/40`}>
                       {selectedAccent === accent.id && <Check className="w-4 h-4 text-white" />}
                   </div>
                   <span className="text-xs font-bold text-white/60">{accent.label}</span>
               </button>
           ))}
        </div>
      </section>

      {/* InterFace Density */}
      <section className="space-y-4">
        <h3 className="text-xs font-black text-white/20 uppercase tracking-[0.2em] px-1">Interface Density</h3>
        <div className="glass-premium overflow-hidden border border-white/10 divide-y divide-white/5">
             <div className="p-6 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-blue-400 transition-colors">
                        <Layout className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-white">Compact Mode</p>
                        <p className="text-xs text-white/30 truncate">Fits more tasks on screen by reducing margins.</p>
                    </div>
                </div>
                <button className="w-12 h-6 rounded-full bg-white/10 relative">
                    <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white/40" />
                </button>
             </div>
             <div className="p-6 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-purple-400 transition-colors">
                        <Type className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-white">Large Typography</p>
                        <p className="text-xs text-white/30 truncate">Increase font size for better readability.</p>
                    </div>
                </div>
                <button className="w-12 h-6 rounded-full bg-purple-600 relative">
                    <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-white shadow-md shadow-purple-900/40" />
                </button>
             </div>
        </div>
      </section>
    </div>
  )
}
