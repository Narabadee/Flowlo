"use client"

import React, { useState, useEffect } from "react"
import { SearchPalette } from "@/components/search/SearchPalette"

export function SearchPortal() {
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  useEffect(() => {
    const handleOpen = () => setIsSearchOpen(true)
    window.addEventListener('flowlo-open-search', handleOpen)
    
    return () => {
      window.removeEventListener('flowlo-open-search', handleOpen)
    }
  }, [])

  return <SearchPalette isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
}
