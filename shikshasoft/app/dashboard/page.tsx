'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Users, BookOpen, ClipboardList, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const [stats, setStats] = useState({
    students: 0,
    batches: 0,
    tests: 0,
    pendingFees: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      const [{ count: students }, { count: batches }, { count: tests }] = await Promise.all([
        supabase.from('students').select('*', { count: 'exact', head: true }),
        supabase.from('batches').select('*', { count: 'exact', head: true }),
        supabase.from('tests').select('*', { count: 'exact', head: true }),
      ])
      setStats({
        students: students || 0,
        batches: batches || 0,
        tests: tests || 0,
        pendingFees: 0,
      })
      setLoading(false)
    }
    fetchStats()
  }, [])

  const cards = [
    { label: 'कुल छात्र',   value: stats.students, icon: Users,         color: 'bg-blue-50 text-blue-700',   border: 'border-blue-200' },
    { label: 'बैच',         value: stats.batches,  icon: BookOpen,       color: 'bg-green-50 text-green-700', border: 'border-green-200' },
    { label: 'टेस्ट हुए',   value: stats.tests,    icon: ClipboardList,  color: 'bg-purple-50 text-purple-700', border: 'border-purple-200' },
    { label: 'बकाया फीस',   value: `₹${stats.pendingFees}`, icon: TrendingUp, color: 'bg-orange-50 text-orange-700', border: 'border-orange-200' },
  ]

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">नमस्ते 🙏</h1>
        <p className="text-gray-500 text-sm mt-1">
          {new Date().toLocaleDateString('hi-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color, border }) => (
          <div key={label} className={`bg-white rounded-xl border ${border} p-5`}>
            <div className={`inline-flex p-2 rounded-lg ${color} mb-3`}>
              <Icon size={20} />
            </div>
            <div className="text-2xl font-semibold text-gray-900">
              {loading ? '...' : value}
            </div>
            <div className="text-sm text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-medium text-gray-800 mb-4">जल्दी करें</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <a href="/students" className="flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
            <Users size={18} className="text-blue-700" />
            <span className="text-sm font-medium text-blue-700">नया छात्र जोड़ें</span>
          </a>
          <a href="/batches" className="flex items-center gap-3 p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
            <BookOpen size={18} className="text-green-700" />
            <span className="text-sm font-medium text-green-700">नया बैच बनाएं</span>
          </a>
          <a href="/marks" className="flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
            <ClipboardList size={18} className="text-purple-700" />
            <span className="text-sm font-medium text-purple-700">टेस्ट के अंक डालें</span>
          </a>
        </div>
      </div>
    </div>
  )
}
