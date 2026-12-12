import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, FolderOpen, Link2, LockKeyhole, Mail, Pencil, Plus, Settings2, Upload } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { bucket, catalog, checked, kinds, publicUrl, supabase, uploadResource } from '@/lib/material'

const panel = 'grid gap-3 rounded-2xl border border-border bg-white p-4 sm:p-6'

function Field({ label, children }) {
  return <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>
}

function SubjectThemeField({ theme = 'web' }) {
  return <Field label="Biểu tượng">
    <select name="theme" defaultValue={theme}>
      <option value="scratch">Scratch</option>
      <option value="game-maker">Game Maker</option>
      <option value="python">Python</option>
      <option value="web">Web</option>
      {theme === 'creative' && <option value="creative" hidden>Thiết kế</option>}
    </select>
  </Field>
}

function Login() {
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function signIn(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setPending(true)
    setStatus('')
    try {
      const { error } = await supabase.auth.signInWithPassword(data)
      if (error) {
        setStatus(error.code === 'invalid_credentials' ? 'Email hoặc mật khẩu chưa đúng.' : error.message)
      }
    } catch {
      setStatus('Chưa thể kết nối để đăng nhập. Bạn thử lại nhé.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section aria-labelledby="login-title" className="mx-auto my-3 grid max-w-4xl overflow-hidden rounded-[1.65rem] border border-[#e8dff0] bg-white shadow-[0_18px_54px_#2920440e] sm:my-6 sm:rounded-[2rem] md:grid-cols-[0.94fr_1fr]">
      <div className="relative hidden overflow-hidden bg-[#b099bc] md:block">
        <img className="absolute inset-0 size-full object-cover object-[48%_center]" src="/material-study-desk.jpg" alt="" width="1536" height="1024" />
      </div>
      <div className="px-5 py-8 sm:px-10 sm:py-11">
        <span className="grid size-12 place-items-center rounded-2xl bg-[#f1e9fa] text-[#64459a]">
          <LockKeyhole size={22} aria-hidden />
        </span>
        <h1 id="login-title" className="mt-5 text-[clamp(2rem,5vw,2.6rem)] leading-tight tracking-[-0.035em] text-[#25203d] [font-family:Georgia,serif]">Đăng nhập quản trị</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Dùng tài khoản quản trị để cập nhật học liệu trên Material.</p>

        <form className="mt-7 grid gap-4" onSubmit={signIn} aria-busy={pending}>
          <div className="grid gap-1.5">
            <label htmlFor="admin-email" className="text-sm font-semibold">Email</label>
            <div className="relative">
              <Mail size={17} aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input id="admin-email" type="email" name="email" autoComplete="username" placeholder="ten@example.com" className="min-h-12 rounded-xl pl-10" required />
            </div>
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="admin-password" className="text-sm font-semibold">Mật khẩu</label>
            <div className="relative">
              <LockKeyhole size={17} aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input id="admin-password" type={showPassword ? 'text' : 'password'} name="password" autoComplete="current-password" className="min-h-12 rounded-xl pr-12 pl-10" required />
              <button type="button" aria-controls="admin-password" aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute top-1/2 right-1 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
              </button>
            </div>
          </div>
          {status && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{status}</p>}
          <Button className="mt-1 min-h-12 rounded-xl" disabled={pending}>
            {pending ? 'Đang đăng nhập…' : 'Đăng nhập'} {!pending && <ArrowRight size={17} aria-hidden />}
          </Button>
        </form>
      </div>
    </section>
  )
}

function SignOut() {
  const [error, setError] = useState('')
  return <div><Button variant="outline" onClick={async () => {
    const result = await supabase.auth.signOut()
    setError(result.error?.message ?? '')
  }}>Đăng xuất</Button>{error && <p role="alert">{error}</p>}</div>
}

export function Admin() {
  const [session, setSession] = useState(undefined)
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === null) return <Login />
  if (session?.user.app_metadata?.material_admin) return <Dashboard key={session.user.id} />

  return <>
    <h1 className="mb-6 text-3xl font-bold tracking-tight">Quản trị học liệu</h1>
    {!supabase ? <p className={panel}>Thư viện đang dùng dữ liệu mẫu. Cấu hình Supabase để đăng nhập và cập nhật tài liệu.</p>
      : session === undefined ? <p role="status">Đang kiểm tra phiên đăng nhập…</p>
      : <div className={panel}><p>Tài khoản này chưa có quyền quản trị.</p><SignOut /></div>}
  </>
}

function Dashboard() {
  const [params, setParams] = useSearchParams()
  const [subjects, setSubjects] = useState(null)
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  const subject = subjects?.find((item) => item.id === params.get('subject')) ?? subjects?.[0]
  const module = subject?.modules.find((item) => item.id === params.get('module')) ?? subject?.modules[0]
  const lesson = module?.lessons.find((item) => item.id === params.get('lesson'))
  const view = params.get('view')
  const editingLesson = view === 'details' && lesson
  const creatingLesson = view === 'new-lesson' && module && !lesson

  useEffect(() => {
    let current = true
    catalog(true).then(
      (data) => { if (current) setSubjects(data) },
      (error) => { if (current) setStatus(error.message) },
    )
    return () => { current = false }
  }, [])

  function open({ subjectId = subject?.id, moduleId = module?.id, lessonId, nextView } = {}, options) {
    const next = new URLSearchParams()
    if (subjectId) next.set('subject', subjectId)
    if (moduleId) next.set('module', moduleId)
    if (lessonId) next.set('lesson', lessonId)
    if (nextView) next.set('view', nextView)
    setStatus('')
    setParams(next, options)
    window.scrollTo(0, 0)
  }

  async function run(action, form) {
    setPending(true)
    setStatus('')
    try {
      await action()
      form?.reset()
      setStatus('Đã lưu thay đổi.')
    } catch (error) {
      setStatus(error.message)
    }
    try {
      setSubjects(await catalog(true))
    } catch (error) {
      setStatus((current) => [current, error.message].filter(Boolean).join(' · '))
    } finally {
      setPending(false)
    }
  }

  function submit(action, clear = false) {
    return (event) => {
      event.preventDefault()
      const form = event.currentTarget
      run(() => action(new FormData(form)), clear ? form : null)
    }
  }

  function update(table, id, values) {
    return supabase.from(table).update(values).eq('id', id).then(checked)
  }

  async function addSubject(data) {
    const created = checked(await supabase.from('subjects').insert(Object.fromEntries(data)).select('id').single())
    open({ subjectId: created.id, moduleId: null }, { replace: true })
  }

  async function saveLesson(data) {
    const values = {
      title: data.get('title'), description: data.get('description'),
      position: Number(data.get('position')), published: data.has('published'),
    }
    if (editingLesson) {
      await update('lessons', lesson.id, values)
      return
    }
    const created = checked(await supabase.from('lessons').insert({ ...values, module_id: module.id }).select('id').single())
    open({ lessonId: created.id }, { replace: true })
  }

  async function addLink(data) {
    const url = publicUrl(data.get('url'))
    if (!url) throw new Error('Nhập liên kết bắt đầu bằng https:// hoặc http://.')
    checked(await supabase.from('resources').insert({ lesson_id: lesson.id, kind: 'link', title: data.get('title'), url }))
  }

  async function removeResource(resource) {
    if (!window.confirm('Xóa tài liệu “' + resource.title + '”?')) return
    await run(async () => {
      if (resource.storage_path) checked(await supabase.storage.from(bucket).remove([resource.storage_path]))
      checked(await supabase.from('resources').delete().eq('id', resource.id))
    })
  }

  return <div className="grid gap-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-bold tracking-tight">Quản trị học liệu</h1>
      <SignOut />
    </div>
    {(pending || status) && <p role="status" className="rounded-xl border border-border bg-white px-4 py-3 text-sm text-muted-foreground">{pending ? 'Đang lưu…' : status}</p>}

    {subjects === null ? (!status && <p role="status" className={panel}>Đang tải danh sách môn học…</p>)
      : view === 'new-subject' ? <>
        <BackToLessons disabled={pending} onClick={() => open()} />
        <form className={panel + ' w-full max-w-xl'} onSubmit={submit(addSubject, true)}>
          <h2 className="text-xl font-bold">Tạo môn học</h2>
          <Field label="Tên môn"><Input name="title" required maxLength={120} /></Field>
          <Field label="Mô tả"><textarea name="description" rows={2} /></Field>
          <SubjectThemeField />
          <Button disabled={pending} className="justify-self-start">Tạo môn và 3 học phần</Button>
        </form>
      </>
      : view === 'settings' && subject ? <>
        <BackToLessons disabled={pending} onClick={() => open()} />
        <section className="grid items-start gap-4 md:grid-cols-2">
          <form key={JSON.stringify([subject.id, subject.title, subject.description, subject.theme])} className={panel} onSubmit={submit((data) => update('subjects', subject.id, Object.fromEntries(data)))}>
            <h2 className="text-xl font-bold">Cài đặt môn học</h2>
            <Field label="Tên môn"><Input name="title" defaultValue={subject.title} required maxLength={120} /></Field>
            <Field label="Mô tả"><textarea name="description" rows={2} defaultValue={subject.description} /></Field>
            <SubjectThemeField theme={subject.theme} />
            <Button disabled={pending} className="justify-self-start">Lưu môn học</Button>
          </form>
          {module && <form key={JSON.stringify([module.id, module.title])} className={panel} onSubmit={submit((data) => update('modules', module.id, Object.fromEntries(data)))}>
            <h2 className="text-xl font-bold">Học phần {module.position}</h2>
            <Field label="Tên học phần"><Input name="title" defaultValue={module.title} required maxLength={120} /></Field>
            <Button variant="outline" disabled={pending} className="justify-self-start">Đổi tên học phần</Button>
          </form>}
        </section>
      </>
      : lesson || creatingLesson ? <>
        <BackToLessons disabled={pending} onClick={() => open()} />
        <section className={panel} aria-labelledby="managed-lesson-title">
          <p className="text-sm font-medium text-muted-foreground">{subject.title} · Học phần {module.position} · {module.title}</p>
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="managed-lesson-title" className="min-w-0 wrap-break-word text-2xl font-bold tracking-tight">{lesson ? 'Buổi ' + lesson.position + ' · ' + lesson.title : 'Thêm buổi học'}</h2>
            {lesson && <LessonStatus published={lesson.published} />}
          </div>
          {lesson && <nav aria-label="Quản lý buổi" className="mt-1 flex flex-wrap gap-2 border-t border-border pt-3">
            <Button variant={editingLesson ? 'outline' : 'default'} type="button" aria-current={editingLesson ? undefined : 'page'} disabled={pending} onClick={() => open({ lessonId: lesson.id })}><FolderOpen size={16} aria-hidden /> Tài liệu</Button>
            <Button variant={editingLesson ? 'default' : 'outline'} type="button" aria-current={editingLesson ? 'page' : undefined} disabled={pending} onClick={() => open({ lessonId: lesson.id, nextView: 'details' })}><Pencil size={15} aria-hidden /> Thông tin buổi</Button>
          </nav>}
        </section>
        {creatingLesson || editingLesson ? <form key={JSON.stringify([module.id, lesson?.id, lesson?.title, lesson?.position, lesson?.description, lesson?.published])} onSubmit={submit(saveLesson)} className={panel + ' w-full max-w-2xl'}>
          <Field label="Tên buổi"><Input name="title" defaultValue={lesson?.title} required maxLength={160} /></Field>
          <Field label="Số thứ tự"><Input name="position" type="number" min="1" max="32767" defaultValue={lesson?.position ?? (module.lessons.at(-1)?.position ?? 0) + 1} required /></Field>
          <Field label="Tóm tắt"><textarea name="description" defaultValue={lesson?.description} rows={3} /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={lesson?.published} /> Công bố buổi học</label>
          <Button className="justify-self-start" disabled={pending}>{lesson ? 'Lưu buổi học' : 'Tạo buổi và thêm tài liệu'}</Button>
        </form> : <section key={lesson.id} className="grid gap-4" aria-label="Tài liệu của buổi">
          <div className="grid items-start gap-4 md:grid-cols-2">
            <div className={panel}>
              <h3 className="flex items-center gap-2 text-lg font-bold"><Upload size={18} className="text-primary" aria-hidden /> Tải tài liệu lên</h3>
              <UploadForm lessonId={lesson.id} pending={pending} run={run} />
            </div>
            <form className={panel} onSubmit={submit(addLink, true)}>
              <h3 className="flex items-center gap-2 text-lg font-bold"><Link2 size={18} className="text-primary" aria-hidden /> Thêm liên kết</h3>
              <Field label="Tên liên kết"><Input name="title" required /></Field>
              <Field label="Địa chỉ liên kết"><Input name="url" type="url" required placeholder="https://…" /></Field>
              <Button variant="outline" disabled={pending} className="justify-self-start">Thêm liên kết</Button>
            </form>
          </div>
          <div className={panel}>
            <h3 className="text-lg font-bold">Tài liệu đã thêm <span className="ml-1 text-sm font-medium text-muted-foreground">({lesson.resources.length})</span></h3>
            {lesson.resources.length === 0 ? <p className="rounded-xl bg-muted/65 p-4 text-sm text-muted-foreground">Buổi này chưa có tài liệu.</p>
              : <ul className="divide-y divide-border">
                {lesson.resources.map((item) => <li key={item.id} className="flex flex-wrap items-end gap-2 py-3 first:pt-0 last:pb-0">
                  <form className="flex min-w-0 flex-1 flex-wrap items-end gap-2" key={item.title} onSubmit={submit((data) => update('resources', item.id, Object.fromEntries(data)))}>
                    <div className="min-w-35 flex-1">
                      <p className="mb-1 text-xs font-medium text-muted-foreground">{kinds[item.kind]}</p>
                      <Input aria-label="Tên tài liệu" name="title" defaultValue={item.title} required />
                    </div>
                    <Button variant="outline" disabled={pending}>Lưu tên</Button>
                  </form>
                  <Button variant="ghost" type="button" className="text-red-700" disabled={pending} onClick={() => removeResource(item)} aria-label={'Xóa ' + item.title}>Xóa</Button>
                </li>)}
              </ul>}
          </div>
        </section>}
      </>
      : <>
        <section className={panel} aria-label="Chọn môn và học phần">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Môn và học phần</h2>
            <div className="flex flex-wrap gap-2">
              {subject && <Button type="button" variant="ghost" disabled={pending} onClick={() => open({ nextView: 'settings' })}><Settings2 size={16} aria-hidden /> Cài đặt môn và học phần</Button>}
              <Button type="button" variant="outline" disabled={pending} onClick={() => open({ nextView: 'new-subject' })}><Plus size={16} aria-hidden /> Thêm môn</Button>
            </div>
          </div>
          {subject ? <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Môn học"><select aria-label="Môn học" value={subject.id} onChange={(event) => open({ subjectId: event.target.value, moduleId: null })} disabled={pending}>
              {subjects.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select></Field>
            {module && <Field label="Học phần"><select aria-label="Học phần" value={module.id} onChange={(event) => open({ moduleId: event.target.value })} disabled={pending}>
              {subject.modules.map((item) => <option key={item.id} value={item.id}>{item.position} · {item.title}</option>)}
            </select></Field>}
          </div> : <p className="text-sm text-muted-foreground">Chưa có môn học. Tạo môn để thêm buổi và tải tài liệu lên.</p>}
        </section>
        {module && <LessonList module={module} pending={pending} onCreate={() => open({ nextView: 'new-lesson' })} onOpen={(id) => open({ lessonId: id })} />}
      </>}
  </div>
}

function BackToLessons({ disabled, onClick }) {
  return <Button variant="ghost" type="button" className="justify-self-start" disabled={disabled} onClick={onClick}><ArrowLeft size={16} aria-hidden /> Quay lại danh sách buổi</Button>
}

function LessonStatus({ published }) {
  const color = published ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'
  return <span className={'inline-block w-fit rounded-full px-2.5 py-1 text-xs font-semibold ' + color}>{published ? 'Đã công bố' : 'Bản nháp'}</span>
}

function LessonList({ module, pending, onCreate, onOpen }) {
  return <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-white" aria-labelledby="lesson-list-title">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
      <div>
        <h2 id="lesson-list-title" className="text-xl font-bold">Danh sách buổi học</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{module.title} · {module.lessons.length} buổi</p>
      </div>
      <Button type="button" disabled={pending} onClick={onCreate}><Plus size={16} aria-hidden /> Thêm buổi</Button>
    </div>
    {module.lessons.length === 0 ? <p className="px-6 py-8 text-center text-sm text-muted-foreground">Học phần này chưa có buổi học.</p>
      : <ul className="divide-y divide-border">
        {module.lessons.map((lesson) => <li key={lesson.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
          <div className="flex min-w-40 flex-1 items-center gap-3">
            <span aria-label={'Buổi ' + lesson.position} className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f2ecfa] text-sm font-bold tabular-nums text-primary">{String(lesson.position).padStart(2, '0')}</span>
            <div className="min-w-0">
              <h3 className="wrap-break-word font-semibold">{lesson.title}</h3>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <LessonStatus published={lesson.published} />
                <span className="text-xs text-muted-foreground">{lesson.resources.length} tài liệu</span>
              </div>
            </div>
          </div>
          <Button type="button" variant="outline" disabled={pending} onClick={() => onOpen(lesson.id)}><FolderOpen size={16} aria-hidden /> Quản lý tài liệu</Button>
        </li>)}
      </ul>}
  </section>
}

function UploadForm({ lessonId, pending, run }) {
  const [files, setFiles] = useState([])

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    run(async () => {
      for (const file of files) {
        try {
          await uploadResource(lessonId, file)
          setFiles((current) => current.filter((item) => item !== file))
        } catch (error) {
          throw new Error(file.name + ' · ' + error.message, { cause: error })
        }
      }
      form.reset()
    })
  }

  return <form className="grid gap-2" onSubmit={submit}>
    <Field label="Chọn tệp"><Input type="file" className="min-h-12 file:mr-3 file:rounded-md file:bg-violet-100 file:px-2.5 file:py-1.5 file:font-medium file:text-primary" multiple disabled={pending} onChange={(event) => {
      setFiles(Array.from(event.target.files))
      event.target.value = ''
    }} /></Field>
    {files.length > 0 && <ul aria-label="Tệp chờ tải" className="break-all text-sm text-muted-foreground">
      {files.map((file, index) => <li key={index}>{file.name}</li>)}
    </ul>}
    <Button disabled={pending || !files.length}>Tải tệp lên</Button>
  </form>
}

