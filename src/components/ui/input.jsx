import { cn } from '@/lib/utils'

export function Input({ className, ...props }) {
  return <input data-slot="input" className={cn('w-full min-h-10 rounded-lg border border-border bg-white px-3 py-2 text-sm placeholder:text-muted-foreground', className)} {...props} />
}
