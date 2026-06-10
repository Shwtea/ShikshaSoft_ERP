export type Institute = {
  id: string
  name: string
  owner_name: string
  phone: string
  city: string
  created_at: string
}

export type Batch = {
  id: string
  institute_id: string
  name: string
  subject: string
  timing: string
}

export type Student = {
  id: string
  batch_id: string
  name: string
  parent_phone: string
  roll_no: string
  batch?: Batch
}

export type Test = {
  id: string
  batch_id: string
  name: string
  max_marks: number
  test_date: string
}

export type Mark = {
  id: string
  test_id: string
  student_id: string
  marks_obtained: number
  student?: Student
}

export function getGrade(marks: number, maxMarks: number): string {
  const pct = (marks / maxMarks) * 100
  if (pct >= 90) return 'A+'
  if (pct >= 80) return 'A'
  if (pct >= 70) return 'B+'
  if (pct >= 60) return 'B'
  if (pct >= 50) return 'C'
  return 'F'
}

export function getGradeColor(grade: string): string {
  if (grade === 'A+' || grade === 'A') return 'bg-green-100 text-green-800'
  if (grade === 'B+' || grade === 'B') return 'bg-blue-100 text-blue-800'
  if (grade === 'C') return 'bg-yellow-100 text-yellow-800'
  return 'bg-red-100 text-red-800'
}
