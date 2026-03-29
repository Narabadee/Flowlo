import type { Metadata } from "next"
import { Inter, Outfit } from "next/font/google"
import "./globals.css"
import { Sidebar } from "@/components/layout/Sidebar"
import { TopBar } from "@/components/layout/TopBar"
import { SearchPortal } from "@/components/search/SearchPortal"
import { NotificationPortal } from "@/components/ui/NotificationPortal"
import { Providers } from "@/components/layout/Providers"
import { BackgroundEffects } from "@/components/ui/BackgroundEffects"

import { cn } from "@/lib/utils"

const inter = Inter({ subsets: ["latin"], variable: "--font-geist-sans" })
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" })

export const metadata: Metadata = {
  title: "Flowlo | Next-Gen Task Management",
  description: "Experience the flow of productivity with beautiful design.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(inter.variable, outfit.variable, "font-sans antialiased")}>
        <BackgroundEffects />
        <Providers>
          <div className="flex min-h-screen bg-transparent text-[#f0f2f5]">
            <Sidebar />
            {/* ml-72 clears the fixed sidebar (left-4 + w-64 = 272px → 288px with gap) */}
            <div className="flex-1 flex flex-col min-w-0 ml-72">
              <TopBar />
              {/* pt-24 clears the fixed topbar (top-4 + h-16 = 80px + 16px gap) */}
              <main className="flex-1 flex flex-col min-w-0 pt-24 px-8 pb-8">
                {children}
              </main>
            </div>
          </div>

          {/* Global Portals (Client Components) */}
          <SearchPortal />
          <NotificationPortal />
        </Providers>
      </body>
    </html>
  )
}
