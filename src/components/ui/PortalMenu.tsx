"use client"

import React, { useState, useRef, useEffect, ReactNode } from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"

interface PortalMenuProps {
  trigger: ReactNode
  children: ReactNode
  className?: string
  align?: "left" | "right"
}

export function PortalMenu({ trigger, children, className, align = "right" }: PortalMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLDivElement>(null)

  const updateCoords = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect()
      const scrollX = window.scrollX
      const scrollY = window.scrollY
      
      setCoords({
        top: rect.bottom + scrollY,
        left: align === "right" ? rect.right + scrollX - 160 : rect.left + scrollX,
      })
    }
  }

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isOpen) {
      updateCoords()
    }
    setIsOpen(!isOpen)
  }

  useEffect(() => {
    if (isOpen) {
      window.addEventListener("scroll", updateCoords, true)
      window.addEventListener("resize", updateCoords)
    } else {
      window.removeEventListener("scroll", updateCoords, true)
      window.removeEventListener("resize", updateCoords)
    }
    return () => {
      window.removeEventListener("scroll", updateCoords, true)
      window.removeEventListener("resize", updateCoords)
    }
  }, [isOpen])

  return (
    <div className="relative inline-block" ref={triggerRef}>
      <div onClick={toggleMenu} className="flex">
        {trigger}
      </div>

      {isOpen && typeof document !== "undefined" && createPortal(
        <>
          <div 
            className="fixed inset-0" 
            style={{ zIndex: 9998 }}
            onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} 
          />
          <div 
            style={{ 
                position: "fixed",
                top: coords.top + 8,
                left: coords.left,
                minWidth: "160px",
                zIndex: 9999
            }}
            className={cn(
              "py-2 bg-[#0f1115] border border-white/10 rounded-xl shadow-2xl animate-in fade-in slide-in-from-top-1 duration-200",
              className
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </div>
        </>,
        document.body
      )}
    </div>
  )
}
