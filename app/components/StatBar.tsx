'use client'

import type { StatRange } from '@/lib/types'

interface StatBarProps {
  label: string
  stat: StatRange | null
}

export function StatBar({ label, stat }: StatBarProps) {
  const value = stat ? Math.round((stat.min + stat.max) / 2) : null

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-16 text-slate-400 shrink-0">{label}</span>
      {value === null || !stat?.revealed ? (
        <span className="text-slate-500 italic">?</span>
      ) : (
        <>
          <div className="flex-1 bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-teal-400 rounded-full transition-all"
              style={{ width: `${Math.min(100, value)}%` }}
            />
          </div>
          <span className="w-7 text-right text-slate-300">{value}</span>
        </>
      )}
    </div>
  )
}
