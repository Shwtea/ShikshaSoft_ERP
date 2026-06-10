'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, BookOpen, ClipboardList, GraduationCap } from 'lucide-react'

const navItems = [
  { href: '/dashboard', label: 'डैशबोर्ड', icon: LayoutDashboard },
  { href: '/batches',   label: 'बैच',        icon: BookOpen },
  { href: '/students',  label: 'छात्र',       icon: Users },
  { href: '/marks',     label: 'अंक / टेस्ट', icon: ClipboardList },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-56 min-h-screen bg-[#1E3A8A] text-white flex flex-col">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-blue-700">
        <div className="flex items-center gap-2">
          <GraduationCap size={24} />
          <div>
            <div className="font-semibold text-base leading-tight">ShikshaSoft</div>
            <div className="text-blue-300 text-xs">ERP</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? 'bg-white text-[#1E3A8A] font-medium'
                  : 'text-blue-100 hover:bg-blue-700'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-blue-700 text-blue-300 text-xs">
        रमेश कोचिंग सेंटर
      </div>
    </aside>
  )
}
