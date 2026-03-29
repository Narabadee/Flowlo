"use client"

import React, { useState, useEffect } from "react"
import { NotificationPanel } from "./NotificationPanel"

export function NotificationPortal() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const handleOpen = () => setIsOpen(true)
    window.addEventListener('flowlo-open-notifications', handleOpen)
    
    return () => {
      window.removeEventListener('flowlo-open-notifications', handleOpen)
    }
  }, [])

  return <NotificationPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
}
