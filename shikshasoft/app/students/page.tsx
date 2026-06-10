'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Student, Batch } from '@/lib/types'
import { Plus, Users, Trash2, Search } from 'lucide-react'

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [filterBatch, setFilterBatch] = useState('')
  const [form, setForm] = useState({ name: '', parent_phone: '', roll_no: '', batch_id: '' })
  const [saving, setSaving] = useState(false)

  async function fetchAll() {
    const [{ data: s }, { data: b }] = await Promise.all([
      supabase.from('students').select('*, batch:batches(name)').order('name'),
      supabase.from('batches').select('*').order('name'),
    ])
    setStudents((s as Student[]) || [])
    setBatches(b || [])
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.batch_id) return
    setSaving(true)
    await supabase.from('students').insert({
      name: form.name,
      parent_phone: form.parent_phone,
      roll_no: form.roll_no,
      batch_id: form.batch_id,
    })
    setForm({ name: '', parent_phone: '', roll_no: '', batch_id: '' })
    setShowForm(false)
    setSaving(false)
    fetchAll()
  }

  async function handleDelete(id: string) {
    if (!confirm('क्या आप इस छात्र को हटाना चाहते हैं?')) return
    await supabase.from('students').delete().eq('id', id)
    fetchAll()
  }

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase())
    const matchBatch = filterBatch ? s.batch_id === filterBatch : true
    return matchSearch && matchBatch
  })

  function getInitials(name: string) {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">छात्र</h1>
          <p className="text-gray-500 text-sm mt-1">कुल {students.length} छात्र</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#1E3A8A] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors"
        >
          <Plus size={16} /> नया छात्र
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="bg-white border border-blue-200 rounded-xl p-5 mb-6">
          <h2 className="font-medium text-gray-800 mb-4">नया छात्र जोड़ें</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">छात्र का नाम *</label>
              <input
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="पूरा नाम"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">बैच *</label>
              <select
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 bg-white"
                value={form.batch_id}
                onChange={e => setForm({ ...form, batch_id: e.target.value })}
                required
              >
                <option value="">बैच चुनें</option>
                {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">पिता/माता का फोन (WhatsApp)</label>
              <input
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="10 अंक का नंबर"
                value={form.parent_phone}
                onChange={e => setForm({ ...form, parent_phone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">रोल नंबर</label>
              <input
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="जैसे: 01"
                value={form.roll_no}
                onChange={e => setForm({ ...form, roll_no: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2 flex gap-2 mt-1">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#1E3A8A] text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-50"
              >
                {saving ? 'सेव हो रहा है...' : 'सेव करें'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
                रद्द करें
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            placeholder="नाम से खोजें..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 bg-white"
          value={filterBatch}
          onChange={e => setFilterBatch(e.target.value)}
        >
          <option value="">सभी बैच</option>
          {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </div>

      {/* Students Table */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">लोड हो रहा है...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <Users size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">{search ? 'कोई छात्र नहीं मिला' : 'अभी कोई छात्र नहीं है'}</p>
          {!search && <p className="text-gray-400 text-sm mt-1">ऊपर "नया छात्र" बटन दबाकर शुरू करें</p>}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-gray-500 font-medium">छात्र</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">बैच</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">फोन (Parent)</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">रोल नं.</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(student => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-medium">
                        {getInitials(student.name)}
                      </div>
                      <span className="font-medium text-gray-900">{student.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {(student.batch as any)?.name || '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {student.parent_phone || '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {student.roll_no || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(student.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
