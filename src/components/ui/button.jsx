import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const styles = cva('inline-flex min-h-9 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50', {
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground hover:bg-primary/90',
      outline: 'border border-border bg-white hover:bg-muted',
      ghost: 'hover:bg-muted',
    },
  },
  defaultVariants: { variant: 'default' },
})

export function Button({ className, variant, asChild, ...props }) {
  const Component = asChild ? Slot : 'button'
  return <Component data-slot="button" className={cn(styles({ variant }), className)} {...props} />
}
