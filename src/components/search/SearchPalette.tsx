"use client"

import React, { useState, useEffect } from "react"
import { Search, X, FolderKanban, CheckCircle2, User, Command, ArrowRight } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

interface SearchResult {
  id: string
  type: 'TASK' | 'PROJECT' | 'MEMBER'
  title: string
  subtitle: string
}

const DEMO_RESULTS: SearchResult[] = [
  { id: 't1', type: 'TASK', title: 'Fix Navbar contrast', subtitle: 'Flowlo Core • In Progress' },
  { id: 't2', type: 'TASK', title: 'Deploy Stage 1', subtitle: 'Flowlo Core • Done' },
  { id: 'p1', type: 'PROJECT', title: 'Flowlo Core', subtitle: 'Kanban Project' },
  { id: 'p2', type: 'PROJECT', title: 'Marketing Site', subtitle: 'Scrum Project' },
  { id: 'm1', type: 'MEMBER', title: 'Aris Tech', subtitle: 'Admin' },
  { id: 'm2', type: 'MEMBER', title: 'Sarah Chen', subtitle: 'Member' },
]

export function SearchPalette({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])

  useEffect(() => {
    const handleGlobalOpen = () => {
        // Triggered by TopBar or other components
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        if (isOpen) onClose()
        // else RootLayout handles opening via event or state
      }
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen) {
        setQuery("") // Reset on close
    }
  }, [isOpen])

  useEffect(() => {
    if (query.length > 0) {
      const filtered = DEMO_RESULTS.filter(r => 
        r.title.toLowerCase().includes(query.toLowerCase()) || 
        r.subtitle.toLowerCase().includes(query.toLowerCase())
      )
      setResults(filtered)
    } else {
      setResults([])
    }
  }, [query])

  const getIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'TASK': return <CheckCircle2 className="w-4 h-4 text-emerald-400" />
      case 'PROJECT': return <FolderKanban className="w-4 h-4 text-blue-400" />
      case 'MEMBER': return <User className="w-4 h-4 text-purple-400" />
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-100 flex items-start justify-center pt-[25vh] px-4 pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="relative w-full max-w-2xl liquid-glass overflow-hidden shadow-[0_32px_128px_rgba(0,0,0,0.8)] min-h-[300px] pointer-events-auto flex flex-col"
            style={{ borderRadius: '24px' }}
          >
            <div className="flex items-center gap-4 p-6 border-b border-white/10 bg-white/5">
              <Search className="w-6 h-6 text-white/40" />
              <input
                autoFocus
                placeholder="Search projects, tasks, or members..."
                className="flex-1 bg-transparent border-none outline-none text-xl font-medium text-white placeholder:text-white/20"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-black text-white/40 uppercase tracking-widest">
                ESC
              </div>
            </div>

            <div className="flex-1 overflow-y-auto max-h-[60vh] custom-scrollbar p-2">
              {query.length > 0 ? (
                results.length > 0 ? (
                  <div className="p-2 space-y-4">
                    {['TASK', 'PROJECT', 'MEMBER'].map((type) => {
                      const group = results.filter(r => r.type === type)
                      if (group.length === 0) return null
                      return (
                        <div key={type} className="space-y-1">
                          <h4 className="px-4 text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-2">{type}S</h4>
                          {group.map((result) => (
                            <button
                              key={result.id}
                              className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-white/10 transition-all group text-left relative overflow-hidden"
                            >
                              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                {getIcon(result.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-white group-hover:text-white transition-colors">{result.title}</p>
                                <p className="text-xs text-white/40 font-medium truncate">{result.subtitle}</p>
                              </div>
                              <ArrowRight className="w-4 h-4 text-white/0 group-hover:text-blue-400 group-hover:translate-x-1 transition-all mr-2" />
                            </button>
                          ))}
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 text-white/10">
                      <Search className="w-8 h-8" />
                    </div>
                    <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">No matching results found</p>
                    <p className="text-white/20 text-[10px] mt-1 italic">Try searching for something else</p>
                  </div>
                )
              ) : (
                <div className="p-8">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white-[0.07] transition-colors group cursor-pointer">
                      <h5 className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-4 group-hover:text-white/40 transition-colors">Quick Actions</h5>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-[11px] font-bold text-white/40 hover:text-white transition-colors">
                          <div className="w-6 h-6 rounded bg-blue-500/10 flex items-center justify-center text-blue-400 text-[10px]">P</div>
                          <span>Create New Project</span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] font-bold text-white/40 hover:text-white transition-colors">
                          <div className="w-6 h-6 rounded bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-[10px]">T</div>
                          <span>Add New Task</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white-[0.07] transition-colors group cursor-pointer">
                      <h5 className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-4 group-hover:text-white/40 transition-colors">Navigation</h5>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-[11px] font-bold text-white/40 hover:text-white transition-colors">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-500/40" />
                          <span>Active Sprints</span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] font-bold text-white/40 hover:text-white transition-colors">
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-500/40" />
                          <span>Member Directory</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/10 bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-[9px] font-black text-white/20 uppercase tracking-widest">
                   <span className="px-1.5 py-0.5 rounded border border-white/10 bg-white/5">↑↓</span>
                   Navigate
                </div>
                <div className="flex items-center gap-2 text-[9px] font-black text-white/20 uppercase tracking-widest">
                   <span className="px-1.5 py-0.5 rounded border border-white/10 bg-white/5">Enter</span>
                   Select
                </div>
              </div>
              <p className="text-[9px] font-black text-blue-500/40 uppercase tracking-widest">Powered by Flowlo AI</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
