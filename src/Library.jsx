import { Link, useParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, Cat, Code2, Gamepad2, Layers3, LibraryBig, Palette, Quote, Terminal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { subjectPath } from '@/lib/routes'
import { Resources } from '@/Resources'

const appearance = {
  scratch: { Icon: Cat, color: 'text-[#99471e]', tile: 'bg-[#fce4ce]' },
  'game-maker': { Icon: Gamepad2, color: 'text-[#2a633b]', tile: 'bg-[#e4efcb]' },
  python: { Icon: Terminal, color: 'text-[#236b60]', tile: 'bg-[#d8efeb]' },
  web: { Icon: Code2, color: 'text-[#5740a6]', tile: 'bg-[#eae1f9]' },
  creative: { Icon: Palette, color: 'text-[#9b4a35]', tile: 'bg-[#fbe8e3]' },
}

function SubjectCard({ subject }) {
  const { Icon, color, tile } = appearance[subject.theme] ?? appearance.web
  const lessonCount = subject.modules.reduce((total, module) => total + module.lessons.length, 0)

  return (
    <Link to={subjectPath(subject.id)} className="group flex min-w-0 flex-col overflow-hidden rounded-[1.45rem] border border-border bg-white shadow-[0_2px_10px_#29204406] transition hover:border-primary/35 hover:shadow-[0_12px_30px_#29204414] motion-safe:hover:-translate-y-1">
      <div className={'relative isolate flex h-31 items-end overflow-hidden px-4 pb-4 ' + tile + ' ' + color}>
        <div aria-hidden className="absolute inset-0 -z-10 opacity-25 [background-image:radial-gradient(currentColor_0.8px,transparent_0.8px)] [background-size:11px_11px] [mask-image:linear-gradient(to_left,black,transparent_78%)]" />
        <Icon aria-hidden size={128} strokeWidth={1.15} className="absolute -right-2 -bottom-7 -z-10 -rotate-12 opacity-25 transition-transform motion-safe:group-hover:scale-110" />
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-white/85 bg-white/75 shadow-sm">
          <Icon size={24} aria-hidden />
        </span>
      </div>
      <div className="flex flex-1 flex-col px-4 pt-4 pb-3.5">
        <h3 className="wrap-break-word text-xl font-bold tracking-tight">{subject.title}</h3>
        {subject.description && <p className="mt-1.5 wrap-break-word text-sm leading-relaxed text-muted-foreground">{subject.description}</p>}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Layers3 size={14} aria-hidden /> {subject.modules.length} học phần</span>
              <span aria-hidden>·</span> {lessonCount} buổi
            </span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#f4effb] text-primary transition-colors group-hover:bg-primary group-hover:text-white"><ArrowRight size={16} aria-hidden /></span>
          </div>
        </div>
      </div>
    </Link>
  )
}

const subjectOrder = new Map([
  ['scratch', 0],
  ['gamemaker', 1],
  ['python', 2],
  ['web', 3],
])

function subjectPosition({ title }) {
  const name = title.trim().toLowerCase().replace(/^lập trình\s+/, '').replace(/[\s-]+/g, '')
  return subjectOrder.get(name) ?? subjectOrder.size
}

export function Home({ subjects }) {
  const orderedSubjects = [...subjects].sort((first, second) => subjectPosition(first) - subjectPosition(second))
  return (
    <>
      <section className="relative isolate grid items-center gap-7 overflow-hidden rounded-[1.65rem] bg-[#261c3a] px-5 py-8 text-white sm:gap-9 sm:rounded-[2rem] sm:px-9 sm:py-10 lg:min-h-96 lg:grid-cols-[0.95fr_1fr] lg:px-12" aria-labelledby="home-title">
        <div aria-hidden className="absolute inset-0 -z-10 [background:radial-gradient(ellipse_at_92%_15%,#6b4e83,transparent_62%),radial-gradient(ellipse_at_24%_115%,#523a72,transparent_66%)]" />
        <div>
          <h1 id="home-title" className="text-[clamp(2.75rem,7vw,4.85rem)] leading-[0.99] tracking-[-0.045em] text-[#fff8ec] [font-family:Georgia,serif]">
            Thư viện <span className="block text-[#dac8ff]">học liệu</span>
          </h1>
          <p className="mt-4 max-w-sm text-pretty text-[0.95rem] leading-7 text-[#eee6f7] sm:mt-5 sm:text-base">Bài giảng, hình ảnh, bản ghi âm và mã nguồn được sắp theo từng buổi học.</p>
          {subjects.length > 0 && <Button asChild className="mt-5 min-h-11 rounded-full bg-[#f3eaff] px-4 text-[#38234f] hover:bg-white sm:mt-7">
            <a href="#subjects">Khám phá môn học <ArrowDown size={16} aria-hidden /></a>
          </Button>}
        </div>
        <div className="relative isolate min-h-43 sm:min-h-59 lg:min-h-78">
          <div aria-hidden className="absolute inset-0 -z-10 translate-x-1.5 translate-y-1.5 rounded-[1.3rem] border border-[#e6d4ff]/45 sm:translate-x-2.5 sm:translate-y-2.5 sm:rounded-[1.6rem]" />
          <img src="/material-study-desk.jpg" alt="" width="1536" height="1024" fetchPriority="high" className="absolute inset-0 size-full rounded-[1.3rem] object-cover object-[center_62%] sm:rounded-[1.6rem]" />
        </div>
      </section>

      <LearningQuotes />

      <section id="subjects" tabIndex={-1} className="mt-9 scroll-mt-6 sm:mt-11" aria-labelledby="subjects-title">
        <div className="mb-5 flex items-end justify-between gap-3">
          <h2 id="subjects-title" className="text-2xl font-bold tracking-tight sm:text-[1.75rem]">Môn học</h2>
          {subjects.length > 0 && <span className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold tabular-nums text-muted-foreground sm:text-sm">{subjects.length} môn</span>}
        </div>
        {subjects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {orderedSubjects.map((subject) => <SubjectCard key={subject.id} subject={subject} />)}
          </div>
        ) : (
          <div className="grid justify-items-center rounded-3xl border border-dashed border-[#ded3ec] bg-white/70 px-6 py-9 text-center sm:py-11">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#f2ecfa] text-[#64459a]"><LibraryBig size={22} aria-hidden /></span>
            <h3 className="mt-3 font-semibold">Chưa có môn học</h3>
          </div>
        )}
      </section>
    </>
  )
}

function LearningQuotes() {
  const quotes = [
    'Các con nhớ ôn lại bài sau mỗi buổi học nhé. Chăm luyện mỗi ngày một chút sẽ giúp các con nhớ lâu hơn.',
    'Gặp bài khó, các con cứ thử từng bước. Nếu vẫn chưa hiểu, hãy mạnh dạn hỏi thầy cô nhé.',
    'Trước buổi học mới, các con nhớ chuẩn bị bài và lưu lại sản phẩm mình đã làm nhé.',
  ]

  return (
    <section aria-label="Lời dặn dành cho các con" className="mt-8 grid gap-px overflow-hidden rounded-3xl border border-[#e9dff2] bg-[#e9dff2] sm:mt-10 md:grid-cols-3">
      {quotes.map((quote) => (
        <blockquote key={quote} className="relative bg-[#f8f3fb] px-5 py-5 sm:px-6 sm:py-6">
          <Quote size={21} aria-hidden className="mb-2.5 text-[#8259ad]" />
          <p className="max-w-xs font-sans text-base leading-relaxed font-medium text-[#443452] sm:text-[1.05rem]">{quote}</p>
        </blockquote>
      ))}
    </section>
  )
}

export function Subject({ subjects }) {
  const { subjectId, moduleId, lessonId } = useParams()
  const subject = subjects.find((item) => item.id === subjectId)
  const module = moduleId ? subject?.modules.find((item) => item.id === moduleId) : subject?.modules[0]
  const lesson = lessonId ? module?.lessons.find((item) => item.id === lessonId) : module?.lessons[0]

  if (!subject || (moduleId && !module) || (lessonId && !lesson)) {
    return <p>Không tìm thấy nội dung. <Link to="/" className="text-primary underline">Về thư viện</Link></p>
  }
  const lessonIndex = module?.lessons.indexOf(lesson) ?? -1
  const previous = module?.lessons[lessonIndex - 1]
  const next = module?.lessons[lessonIndex + 1]
  return (
    <>
      <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft size={16} aria-hidden /> Thư viện</Link>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{subject.title}</h1>
      <p className="mt-2 text-muted-foreground">{subject.description}</p>
      <nav aria-label="Học phần" className="my-6 flex flex-wrap gap-2">
        {subject.modules.map((item) => <Button key={item.id} variant={item.id === module?.id ? 'default' : 'outline'} asChild>
          <Link to={subjectPath(subject.id, item.id)} aria-current={item.id === module?.id ? 'true' : undefined}>Học phần {item.position} · {item.title}</Link>
        </Button>)}
      </nav>
      {module ? (
        <div className="grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-border bg-white p-4">
            <h2 className="mb-3 pl-2 font-bold">Danh sách buổi học</h2>
            <ul className="max-h-64 space-y-1 overflow-y-auto p-1 lg:max-h-[65vh]">
              {module.lessons.map((item) => <li key={item.id}><Link
                to={subjectPath(subject.id, module.id, item.id)}
                aria-current={item.id === lesson?.id ? 'page' : undefined}
                className={'flex gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted ' + (item.id === lesson?.id ? 'bg-violet-100 font-semibold text-violet-800' : '')}
              ><span className="min-w-7 tabular-nums">{String(item.position).padStart(2, '0')}</span>{item.title}</Link></li>)}
            </ul>
          </aside>
          <section className="min-w-0 rounded-2xl border border-border bg-white p-5 sm:p-8">
            {lesson ? <>
              <p className="text-sm font-semibold text-primary">Buổi {lesson.position}</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{lesson.title}</h2>
              {lesson.description && <p className="mt-3 whitespace-pre-wrap text-muted-foreground">{lesson.description}</p>}
              <Resources key={lesson.id} resources={lesson.resources} />
              {(previous || next) && <div className="mt-8 flex flex-wrap justify-between gap-2 border-t border-border pt-5">
                {previous && <Button asChild variant="outline"><Link to={subjectPath(subject.id, module.id, previous.id)}><ArrowLeft size={16} aria-hidden /> Buổi trước</Link></Button>}
                {next && <Button asChild variant="outline" className="ml-auto"><Link to={subjectPath(subject.id, module.id, next.id)}>Buổi sau <ArrowRight size={16} aria-hidden /></Link></Button>}
              </div>}
            </> : <p className="text-muted-foreground">Học phần này chưa có buổi được công bố.</p>}
          </section>
        </div>
      ) : <p className="text-muted-foreground">Môn này chưa có học phần.</p>}
    </>
  )
}
