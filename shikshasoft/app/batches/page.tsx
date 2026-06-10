'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Batch } from '@/lib/types'
import { Plus, BookOpen, Trash2 } from 'lucide-react'

export default function BatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', subject: '', timing: '' })
  const [saving, setSaving] = useState(false)

  async function fetchBatches() {
    const { data } = await supabase.from('batches').select('*').order('name')
    setBatches(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchBatches() }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    // NOTE: Replace 'your-institute-id' with actual institute id after setup
    await supabase.from('batches').insert({
      name: form.name,
      subject: form.subject,
      timing: form.timing,
      institute_id: '00000000-0000-0000-0000-000000000001',
    })
    setForm({ name: '', subject: '', timing: '' })
    setShowForm(false)
    setSaving(false)
    fetchBatches()
  }

  async function handleDelete(id: string) {
    if (!confirm('क्या आप यह बैच हटाना चाहते हैं?')) return
    await supabase.from('batches').delete().eq('id', id)
    fetchBatches()
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">बैच</h1>
          <p className="text-gray-500 text-sm mt-1">सभी क्लास बैच यहाँ देखें और बनाएं</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#1E3A8A] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors"
        >
          <Plus size={16} /> नया बैच
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="bg-white border border-blue-200 rounded-xl p-5 mb-6">
          <h2 className="font-medium text-gray-800 mb-4">नया बैच बनाएं</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">बैच का नाम *</label>
              <input
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="जैसे: Class 10 Science"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">विषय</label>
              <input
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="जैसे: विज्ञान, गणित"
                value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">समय</label>
              <input
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="जैसे: सुबह 7:00"
                value={form.timing}
                onChange={e => setForm({ ...form, timing: e.target.value })}
              />
            </div>
            <div className="sm:col-span-3 flex gap-2 mt-1">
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

      {/* Batches List */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">लोड हो रहा है...</div>
      ) : batches.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <BookOpen size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">अभी कोई बैच नहीं है</p>
          <p className="text-gray-400 text-sm mt-1">ऊपर "नया बैच" बटन दबाकर शुरू करें</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {batches.map(batch => (
            <div key={batch.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                    <BookOpen size={18} className="text-blue-700" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{batch.name}</div>
                    {batch.subject && <div className="text-sm text-gray-500">{batch.subject}</div>}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(batch.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors p-1"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {batch.timing && (
                <div className="mt-3 text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-1.5">
                  🕐 {batch.timing}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
