"use client"

import { ReactNode } from "react"
import { motion } from "framer-motion"
import { ChevronRight, Home } from "lucide-react"
import Link from "next/link"

interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: ReactNode
  breadcrumbs?: { label: string; href?: string }[]
}

export function PageHeader({ title, subtitle, actions, breadcrumbs }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-6 mb-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/20">
        <Link href="/" className="hover:text-white transition-colors">
          <Home className="w-3 h-3" />
        </Link>
        <ChevronRight className="w-3 h-3" />
        {breadcrumbs?.map((bc, i) => (
          <div key={bc.label} className="flex items-center gap-2">
            {bc.href ? (
              <Link href={bc.href} className="hover:text-white transition-colors">{bc.label}</Link>
            ) : (
              <span className="text-white/40">{bc.label}</span>
            )}
            {i < breadcrumbs.length - 1 && <ChevronRight className="w-3 h-3" />}
          </div>
        ))}
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-2"
        >
          <h1 className="text-4xl font-bold text-white tracking-tight font-outfit text-glow">{title}</h1>
          {subtitle && <p className="text-white/40 text-sm max-w-2xl">{subtitle}</p>}
        </motion.div>

        {actions && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 shrink-0"
          >
            {actions}
          </motion.div>
        )}
      </div>
      
      <div className="h-px bg-linear-to-r from-white/10 via-white/5 to-transparent" />
    </div>
  )
}
