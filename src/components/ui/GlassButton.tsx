import React from "react"
import { cn } from "@/lib/utils"

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  className?: string
  variant?: "primary" | "secondary" | "ghost"
  showSweep?: boolean
}

export function GlassButton({ 
  children, 
  className, 
  variant = "primary", 
  showSweep = true,
  ...props 
}: GlassButtonProps) {
  return (
    <button
      className={cn(
        "glass-premium glass-refraction inline-flex items-center justify-center font-sans font-medium text-center px-4 py-2 text-sm transition antialiased active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
        showSweep && "light-sweep-trigger",
        variant === "primary" && "text-white bg-white/5 border-white/30 hover:bg-white/10",
        variant === "secondary" && "text-blue-400 bg-blue-500/5 border-blue-500/20 hover:bg-blue-500/10",
        variant === "ghost" && "text-white/60 bg-transparent border-transparent hover:bg-white/5 hover:text-white",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
