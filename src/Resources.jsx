import { useState } from 'react'
import { Code2, Download, ExternalLink, File, FileText, Headphones, Image, Link2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fileUrl, kinds, publicUrl } from '@/lib/material'

const icons = { pdf: FileText, image: Image, audio: Headphones, code: Code2, link: Link2, file: File }

function Resource({ resource }) {
  const [preview, setPreview] = useState(null)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const Icon = icons[resource.kind] ?? File
  const external = resource.kind === 'link' ? publicUrl(resource.url) : null
  const canPreview = ['pdf', 'image', 'audio', 'code'].includes(resource.kind)

  async function act(download) {
    if (!download && preview) {
      setPreview(null)
      setMessage('')
      return
    }
    setPending(true)
    setMessage('')
    try {
      const url = await fileUrl(resource, download)
      if (download) {
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = resource.filename || resource.title
        document.body.append(anchor)
        anchor.click()
        anchor.remove()
      } else if (resource.kind === 'code') {
        const response = await fetch(url)
        if (!response.ok) throw new Error('Không đọc được nội dung tệp.')
        setPreview({ text: await response.text() })
      } else {
        setPreview({ url })
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setPending(false)
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(preview.text)
      setMessage('Đã sao chép mã nguồn.')
    } catch {
      setMessage('Không sao chép tự động được. Bạn có thể chọn đoạn mã và sao chép.')
    }
  }

  return <li className="rounded-xl border border-border p-3">
    <div className="flex flex-wrap items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-violet-100 text-violet-800"><Icon size={20} aria-hidden /></span>
      <div className="min-w-32 flex-1 break-words">
        <h4 className="font-semibold">{resource.title}</h4>
        <p className="text-sm text-muted-foreground">{kinds[resource.kind]}</p>
      </div>
      {external && <Button asChild variant="outline"><a href={external} target="_blank" rel="noreferrer">Mở link <ExternalLink size={15} aria-hidden /></a></Button>}
      {canPreview && <Button type="button" variant="outline" onClick={() => act(false)} disabled={pending} aria-expanded={!!preview}>{preview ? 'Đóng' : resource.kind === 'audio' ? 'Nghe' : 'Xem'}</Button>}
      {resource.kind !== 'link' && <Button type="button" variant="ghost" onClick={() => act(true)} disabled={pending}><Download size={16} aria-hidden /> Tải về</Button>}
    </div>
    {preview && <div className="mt-3">
      {resource.kind === 'code' && <div className="rounded-lg bg-[#222044] p-3 text-white">
        <Button variant="ghost" className="hover:bg-white/15" onClick={copyCode}>Sao chép</Button>
        <pre className="mt-2 max-h-100 overflow-auto text-sm"><code>{preview.text}</code></pre>
      </div>}
      {resource.kind === 'image' && <img className="max-h-120 max-w-full rounded-lg object-contain" src={preview.url} alt={resource.title} />}
      {resource.kind === 'audio' && <audio className="w-full" src={preview.url} controls aria-label={resource.title} />}
      {resource.kind === 'pdf' && <iframe className="h-120 w-full rounded-lg border border-border" title={resource.title} src={preview.url} />}
    </div>}
    {(pending || message) && <p className="mt-2 text-sm text-muted-foreground" role="status">{pending ? 'Đang mở tài liệu…' : message}</p>}
  </li>
}

export function Resources({ resources }) {
  const [filter, setFilter] = useState('')
  const available = [...new Set(resources.map((item) => item.kind))]
  const visible = resources.filter((item) => !filter || item.kind === filter)
  return <section className="mt-7">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-lg font-bold">Tài liệu</h3>
      {available.length > 0 && <select aria-label="Loại tài liệu" value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="">Tất cả loại tệp</option>
        {available.map((kind) => <option value={kind} key={kind}>{kinds[kind]}</option>)}
      </select>}
    </div>
    {visible.length ? <ul className="space-y-2">{visible.map((resource) => <Resource key={resource.id} resource={resource} />)}</ul>
      : <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">Buổi này chưa có tài liệu.</p>}
  </section>
}
