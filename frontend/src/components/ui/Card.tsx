import { HTMLAttributes, forwardRef } from 'react'
import { clsx } from 'clsx'

// ─── Types ───────────────────────────────────────────────────────────────────

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?:   boolean
  padding?: 'sm' | 'md' | 'lg' | 'none'
  glow?:    'blue' | 'gold' | 'green' | 'none'
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      hover   = false,
      padding = 'md',
      glow    = 'none',
      className,
      children,
      ...props
    },
    ref
  ) => {
    const paddingMap = {
      none: '',
      sm:   'p-4',
      md:   'p-6',
      lg:   'p-8',
    }

    const glowMap = {
      none:  '',
      blue:  'hover:border-[rgba(45,91,227,0.35)]  hover:shadow-[0_8px_32px_rgba(45,91,227,0.20)]',
      gold:  'hover:border-[rgba(245,166,35,0.35)] hover:shadow-[0_8px_28px_rgba(245,166,35,0.15)]',
      green: 'hover:border-[rgba(0,212,138,0.35)]  hover:shadow-[0_8px_24px_rgba(0,212,138,0.15)]',
    }

    return (
      <div
        ref={ref}
        className={clsx(
          'rounded-[20px] bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.07)]',
          'transition-all duration-300',
          hover && 'hover:-translate-y-1 cursor-pointer',
          glow !== 'none' && glowMap[glow],
          paddingMap[padding],
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Card.displayName = 'Card'

// ─── Sub-components ──────────────────────────────────────────────────────────

export function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('flex items-center justify-between mb-4', className)} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={clsx('text-base font-bold text-[#E8EDF5]', className)} {...props}>
      {children}
    </h3>
  )
}

export function CardContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('', className)} {...props}>
      {children}
    </div>
  )
}