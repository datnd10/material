import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { Layers3 } from 'lucide-react'
import { catalog } from '@/lib/material'
import { subjectPath } from '@/lib/routes'
import { Home, Subject } from '@/Library'
import { Admin } from '@/Admin'

function PublicLibrary({ detail = false }) {
  const [state, setState] = useState({ data: null, error: '' })
  useEffect(() => {
    let current = true
    catalog().then(
      (data) => { if (current) setState({ data, error: '' }) },
      (error) => { if (current) setState({ data: null, error: error.message }) },
    )
    return () => { current = false }
  }, [])
  if (state.error) return <p className="py-16 text-center" role="alert">Không thể tải thư viện. {state.error}</p>
  if (!state.data) return <p className="py-16 text-center" role="status">Đang tải thư viện…</p>
  return detail ? <Subject subjects={state.data} /> : <Home subjects={state.data} />
}

function LegacySubjectLink() {
  const { subjectId, moduleId, lessonId } = useParams()
  const { search, hash } = useLocation()
  return <Navigate replace to={{ pathname: subjectPath(subjectId, moduleId, lessonId), search, hash }} />
}

function AdminRoute() {
  const { search, hash } = useLocation()
  const params = new URLSearchParams(search)
  const original = params.toString()
  const previousKeys = [['mon', 'subject'], ['hoc-phan', 'module'], ['buoi', 'lesson']]
  for (const [previous, current] of previousKeys) {
    if (!params.has(previous)) continue
    if (!params.has(current)) params.set(current, params.get(previous))
    params.delete(previous)
  }
  const previousViews = new Map([
    ['chi-tiet', 'details'], ['them-buoi', 'new-lesson'],
    ['them-mon', 'new-subject'], ['cai-dat', 'settings'],
  ])
  const view = previousViews.get(params.get('view'))
  if (view) params.set('view', view)

  return original === params.toString()
    ? <Admin />
    : <Navigate replace to={{ pathname: '/admin', search: params.toString(), hash }} />
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col">
        <header className="border-b border-border bg-white">
          <div className="mx-auto flex h-17 max-w-6xl items-center px-5 sm:px-8">
            <Link to="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
              <span className="grid size-9 place-items-center rounded-xl bg-primary text-white"><Layers3 size={20} aria-hidden /></span>
              Material
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
          <Routes>
            <Route index element={<PublicLibrary />} />
            <Route path="subjects/:subjectId" element={<PublicLibrary detail />} />
            <Route path="subjects/:subjectId/modules/:moduleId" element={<PublicLibrary detail />} />
            <Route path="subjects/:subjectId/modules/:moduleId/lessons/:lessonId" element={<PublicLibrary detail />} />
            <Route path="mon/:subjectId/:moduleId?/:lessonId?" element={<LegacySubjectLink />} />
            <Route path="admin" element={<AdminRoute />} />
            <Route path="*" element={<p>Không tìm thấy trang. <Link className="text-primary underline" to="/">Về thư viện</Link></p>} />
          </Routes>
        </main>
        <footer className="border-t border-border px-5 py-5 text-center text-sm text-muted-foreground">Material · Thư viện học liệu</footer>
      </div>
    </BrowserRouter>
  )
}
