'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Batch, Test, Student, Mark } from '@/lib/types'
import { getGrade, getGradeColor } from '@/lib/types'
import { Plus, ClipboardList, Save, CheckCircle } from 'lucide-react'

type MarkRow = { student: Student; marks: string }

export default function MarksPage() {
  const [batches, setBatches] = useState<Batch[]>([])
  const [tests, setTests] = useState<Test[]>([])
  const [selectedBatch, setSelectedBatch] = useState('')
  const [selectedTest, setSelectedTest] = useState('')
  const [markRows, setMarkRows] = useState<MarkRow[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // New test form
  const [showTestForm, setShowTestForm] = useState(false)
  const [testForm, setTestForm] = useState({ name: '', max_marks: '100', test_date: '' })

  useEffect(() => {
    supabase.from('batches').select('*').order('name').then(({ data }) => setBatches(data || []))
  }, [])

  useEffect(() => {
    if (!selectedBatch) { setTests([]); return }
    supabase.from('tests').select('*').eq('batch_id', selectedBatch).order('test_date', { ascending: false })
      .then(({ data }) => setTests(data || []))
    setSelectedTest('')
    setMarkRows([])
  }, [selectedBatch])

  useEffect(() => {
    if (!selectedTest || !selectedBatch) { setMarkRows([]); return }
    setLoading(true)
    Promise.all([
      supabase.from('students').select('*').eq('batch_id', selectedBatch).order('name'),
      supabase.from('marks').select('*').eq('test_id', selectedTest),
    ]).then(([{ data: students }, { data: marks }]) => {
      const rows: MarkRow[] = (students || []).map(s => {
        const existing = (marks || []).find((m: Mark) => m.student_id === s.id)
        return { student: s, marks: existing ? String(existing.marks_obtained) : '' }
      })
      setMarkRows(rows)
      setLoading(false)
    })
  }, [selectedTest, selectedBatch])

  async function handleCreateTest(e: React.FormEvent) {
    e.preventDefault()
    if (!testForm.name || !selectedBatch) return
    const { data } = await supabase.from('tests').insert({
      name: testForm.name,
      max_marks: parseInt(testForm.max_marks),
      test_date: testForm.test_date || new Date().toISOString().split('T')[0],
      batch_id: selectedBatch,
    }).select().single()
    if (data) {
      setTests(prev => [data, ...prev])
      setSelectedTest(data.id)
    }
    setTestForm({ name: '', max_marks: '100', test_date: '' })
    setShowTestForm(false)
  }

  async function handleSaveMarks() {
    if (!selectedTest) return
    setSaving(true)
    setSaved(false)
    const upserts = markRows
      .filter(r => r.marks !== '')
      .map(r => ({
        test_id: selectedTest,
        student_id: r.student.id,
        marks_obtained: parseInt(r.marks) || 0,
      }))
    await supabase.from('marks').upsert(upserts, { onConflict: 'test_id,student_id' })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const currentTest = tests.find(t => t.id === selectedTest)
  const maxMarks = currentTest?.max_marks || 100
  const avgPct = markRows.length
    ? Math.round(markRows.filter(r => r.marks).reduce((a, r) => a + (parseInt(r.marks) / maxMarks) * 100, 0) / markRows.filter(r => r.marks).length)
    : 0

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">अंक / टेस्ट</h1>
        <p className="text-gray-500 text-sm mt-1">टेस्ट बनाएं और सभी छात्रों के अंक एक साथ डालें</p>
      </div>

      {/* Step 1: Select Batch */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
        <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Step 1 — बैच चुनें</div>
        <div className="flex gap-3 flex-wrap">
          {batches.map(b => (
            <button
              key={b.id}
              onClick={() => setSelectedBatch(b.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                selectedBatch === b.id
                  ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                  : 'border-gray-200 text-gray-600 hover:border-blue-300'
              }`}
            >
              {b.name}
            </button>
          ))}
          {batches.length === 0 && <p className="text-sm text-gray-400">पहले बैच बनाएं</p>}
        </div>
      </div>

      {/* Step 2: Select/Create Test */}
      {selectedBatch && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-medium text-gray-400 uppercase tracking-wide">Step 2 — टेस्ट चुनें</div>
            <button
              onClick={() => setShowTestForm(!showTestForm)}
              className="flex items-center gap-1.5 text-xs text-blue-700 font-medium hover:underline"
            >
              <Plus size={13} /> नया टेस्ट
            </button>
          </div>

          {showTestForm && (
            <form onSubmit={handleCreateTest} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 p-4 bg-blue-50 rounded-lg">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">टेस्ट का नाम *</label>
                <input
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="जैसे: Unit Test 1"
                  value={testForm.name}
                  onChange={e => setTestForm({ ...testForm, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">पूर्णांक</label>
                <input
                  type="number"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  value={testForm.max_marks}
                  onChange={e => setTestForm({ ...testForm, max_marks: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">दिनांक</label>
                <input
                  type="date"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  value={testForm.test_date}
                  onChange={e => setTestForm({ ...testForm, test_date: e.target.value })}
                />
              </div>
              <div className="sm:col-span-3 flex gap-2">
                <button type="submit" className="bg-[#1E3A8A] text-white px-4 py-1.5 rounded-lg text-xs font-medium">बनाएं</button>
                <button type="button" onClick={() => setShowTestForm(false)} className="text-xs text-gray-500 px-3 py-1.5 hover:bg-gray-100 rounded-lg">रद्द</button>
              </div>
            </form>
          )}

          <div className="flex gap-2 flex-wrap">
            {tests.map(t => (
              <button
                key={t.id}
                onClick={() => setSelectedTest(t.id)}
                className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
                  selectedTest === t.id
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                    : 'border-gray-200 text-gray-600 hover:border-blue-300'
                }`}
              >
                {t.name}
                <span className="ml-1 opacity-60 text-xs">/ {t.max_marks}</span>
              </button>
            ))}
            {tests.length === 0 && <p className="text-sm text-gray-400">अभी कोई टेस्ट नहीं — ऊपर "नया टेस्ट" बनाएं</p>}
          </div>
        </div>
      )}

      {/* Step 3: Enter Marks */}
      {selectedTest && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <div className="font-medium text-gray-900">
                {currentTest?.name} — पूर्णांक: {maxMarks}
              </div>
              {markRows.filter(r => r.marks).length > 0 && (
                <div className="text-sm text-gray-500 mt-0.5">
                  क्लास औसत: {avgPct}% · {markRows.filter(r => r.marks).length}/{markRows.length} भरे
                </div>
              )}
            </div>
            <button
              onClick={handleSaveMarks}
              disabled={saving}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                saved
                  ? 'bg-green-600 text-white'
                  : 'bg-[#1E3A8A] text-white hover:bg-blue-800'
              }`}
            >
              {saved ? <><CheckCircle size={15} /> सेव हो गया</> : saving ? 'सेव हो रहा है...' : <><Save size={15} /> सभी सेव करें</>}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-10 text-gray-400">लोड हो रहा है...</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-5 py-3 text-gray-500 font-medium w-8">#</th>
                  <th className="text-left px-5 py-3 text-gray-500 font-medium">छात्र</th>
                  <th className="px-5 py-3 text-gray-500 font-medium text-center">अंक (/ {maxMarks})</th>
                  <th className="px-5 py-3 text-gray-500 font-medium text-center">%</th>
                  <th className="px-5 py-3 text-gray-500 font-medium text-center">ग्रेड</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {markRows.map((row, i) => {
                  const m = parseInt(row.marks)
                  const pct = row.marks ? Math.round((m / maxMarks) * 100) : null
                  const grade = row.marks ? getGrade(m, maxMarks) : null
                  return (
                    <tr key={row.student.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 text-gray-400 text-xs">{i + 1}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-medium">
                            {row.student.name.slice(0, 2).toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-900">{row.student.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <input
                          type="number"
                          min={0}
                          max={maxMarks}
                          value={row.marks}
                          onChange={e => {
                            const v = e.target.value
                            setMarkRows(prev => prev.map((r, idx) => idx === i ? { ...r, marks: v } : r))
                          }}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === 'Tab') {
                              e.preventDefault()
                              const next = document.querySelectorAll<HTMLInputElement>('input[type=number]')[i + 1]
                              if (next) next.focus()
                            }
                          }}
                          className="w-20 border border-gray-200 rounded-lg px-2 py-1.5 text-center text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                          placeholder="—"
                        />
                      </td>
                      <td className="px-5 py-3 text-center text-gray-600">
                        {pct !== null ? `${pct}%` : '—'}
                      </td>
                      <td className="px-5 py-3 text-center">
                        {grade ? (
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getGradeColor(grade)}`}>
                            {grade}
                          </span>
                        ) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}

          <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400">
            💡 Tab या Enter दबाएं — अगले छात्र पर jump होगा
          </div>
        </div>
      )}

      {!selectedBatch && (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <ClipboardList size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">ऊपर बैच चुनें, फिर टेस्ट बनाएं</p>
        </div>
      )}
    </div>
  )
}
