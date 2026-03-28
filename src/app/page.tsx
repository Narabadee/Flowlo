import Image from "next/image"
import { Plus, BarChart3, Clock, Rocket } from "lucide-react"
import { GlassButton } from "@/components/ui/GlassButton"

export default function Home() {
  return (
    <div className="space-y-12">
      {/* Header Section */}
      <section className="space-y-4">
        <h2 className="text-4xl font-bold tracking-tight text-white animate-fade-in">
          Welcome back to <span className="text-blue-500">Flowlo</span>
        </h2>
        <p className="text-white/60 text-lg max-w-2xl">
          Your modern team workspace for Kanban and Scrum delivery. 
          Manage projects, assign tasks, and track performance with Liquid Glass clarity.
        </p>
      </section>

      {/* Quick Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="glass-premium glass-refraction light-sweep-trigger p-6 flex flex-col gap-4 group cursor-pointer hover:scale-[1.02]">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:accent-glow transition-all">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">New Project</h3>
            <p className="text-white/50 text-sm">Initialize a new Kanban or Scrum board.</p>
          </div>
        </div>

        <div className="glass-premium glass-refraction light-sweep-trigger p-6 flex flex-col gap-4 group cursor-pointer hover:scale-[1.02]">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Analytics</h3>
            <p className="text-white/50 text-sm">View team velocity and burn-down charts.</p>
          </div>
        </div>

        <div className="glass-premium glass-refraction light-sweep-trigger p-6 flex flex-col gap-4 group cursor-pointer hover:scale-[1.02]">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Active Sprints</h3>
            <p className="text-white/50 text-sm">Track progress on current team goals.</p>
          </div>
        </div>
      </div>

      {/* Featured Project Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-semibold text-white flex items-center gap-3">
            <Rocket className="w-6 h-6 text-blue-500" />
            Recent Projects
          </h3>
          <button className="text-blue-400 text-sm font-medium hover:text-blue-300 transition-colors">
            View All
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card p-6 flex items-center justify-between group overflow-hidden relative">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-white/5 flex items-center justify-center text-2xl font-bold text-white/80" style={{ borderRadius: 'var(--radius)' }}>
                  {i === 1 ? "FL" : "PR"}
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">{i === 1 ? "Flowlo - Core App" : "Marketing Site"}</h4>
                  <div className="flex items-center gap-3 text-sm text-white/40 mt-1">
                    <span>Kanban</span>
                    <span className="w-1 h-1 rounded-full bg-white/20" />
                    <span>42 Active Tasks</span>
                  </div>
                </div>
              </div>
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="w-10 h-10 rounded-full border-2 border-[#0a0c10] bg-white/10 overflow-hidden liquid-glass ring-2 ring-transparent group-hover:ring-blue-500/50 transition-all cursor-pointer">
                    <Image src={`https://i.pravatar.cc/100?u=${i*10 + j}`} alt="Member" width={40} height={40} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="absolute right-0 top-0 h-full w-1 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
