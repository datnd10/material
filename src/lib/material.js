import { createClient } from '@supabase/supabase-js'
import { demo } from '@/demo'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = url && key ? createClient(url, key) : null
export const bucket = 'material-files'

export const kinds = {
  pdf: 'PDF',
  image: 'Ảnh',
  audio: 'Âm thanh',
  code: 'Mã nguồn',
  link: 'Liên kết',
  file: 'Tệp',
}

export function checked({ data, error }) {
  if (error) throw new Error(error.message)
  return data
}

export async function catalog(admin = false) {
  if (!supabase) return demo
  let query = supabase.from('subjects').select(
    '*, modules(*, lessons(*, resources(*)))',
  ).order('position', { referencedTable: 'modules' })
    .order('position', { referencedTable: 'modules.lessons' })
    .order('created_at', { referencedTable: 'modules.lessons.resources' })
    .order('title')
  if (!admin) query = query.eq('modules.lessons.published', true)
  return checked(await query)
}

export function publicUrl(input) {
  try {
    const url = new URL(input)
    if (['http:', 'https:'].includes(url.protocol)) return url.href
  } catch {
    return null
  }
  return null
}

export async function fileUrl(resource, download = false) {
  if (!resource.storage_path) {
    if (resource.url?.startsWith('/demo/')) return resource.url
    const url = publicUrl(resource.url)
    if (url) return url
    throw new Error('Đường dẫn tài liệu không hợp lệ.')
  }
  const options = download ? { download: resource.filename } : undefined
  const result = checked(await supabase.storage.from(bucket).createSignedUrl(resource.storage_path, 300, options))
  return result.signedUrl
}

export function guessKind(file) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf'
  if (/^image\/(jpeg|png|gif|webp|avif|bmp)$/.test(file.type)) return 'image'
  if (file.type.startsWith('audio/')) return 'audio'
  if (/\.(js|jsx|ts|tsx|html|css|py|java|c|cpp|cs|json|txt|md|sql|go|rb|rs|php|vue|xml|sh|kt)$/i.test(file.name)) return 'code'
  return 'file'
}

export async function uploadResource(lessonId, file) {
  const kind = guessKind(file)
  const path = lessonId + '/' + crypto.randomUUID()
  const contentType = kind === 'pdf' ? 'application/pdf'
    : ['image', 'audio'].includes(kind) ? file.type : 'application/octet-stream'
  checked(await supabase.storage.from(bucket).upload(path, file, { contentType }))
  const { error } = await supabase.from('resources').insert({
    lesson_id: lessonId, kind, title: file.name, storage_path: path, filename: file.name,
  })
  if (error) {
    const cleanup = await supabase.storage.from(bucket).remove([path])
    if (cleanup.error) throw new Error(error.message + ' · ' + cleanup.error.message)
    throw new Error(error.message)
  }
}
