import { ButtonHTMLAttributes, forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { clsx } from 'clsx'

// ─── Types ───────────────────────────────────────────────────────────────────

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold'
type Size    = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:  Variant
  size?:     Size
  loading?:  boolean
  fullWidth?: boolean
  leftIcon?:  React.ReactNode
  rightIcon?: React.ReactNode
}

// ─── Style maps ──────────────────────────────────────────────────────────────

const variantStyles: Record<Variant, string> = {
  primary:   'bg-gradient-to-r from-[#1B3A8A] to-[#2D5BE3] text-white shadow-[0_8px_32px_rgba(45,91,227,0.40)] hover:brightness-110',
  secondary: 'bg-[rgba(255,255,255,0.06)] text-[#8A9BC0] border border-[rgba(255,255,255,0.10)] hover:bg-[rgba(255,255,255,0.10)]',
  ghost:     'bg-transparent text-[#8A9BC0] hover:text-white hover:bg-[rgba(255,255,255,0.05)]',
  danger:    'bg-gradient-to-r from-[#8A1B1B] to-[#D0021B] text-white shadow-[0_8px_24px_rgba(208,2,27,0.35)] hover:brightness-110',
  gold:      'bg-gradient-to-r from-[#F5A623] to-[#FF6B35] text-white shadow-[0_8px_28px_rgba(245,166,35,0.35)] hover:brightness-110',
}

const sizeStyles: Record<Size, string> = {
  sm: 'h-8  px-3  text-sm  rounded-[10px] gap-1.5',
  md: 'h-11 px-5  text-[15px] rounded-[12px] gap-2',
  lg: 'h-13 px-7  text-base  rounded-[14px] gap-2.5',
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant   = 'primary',
      size      = 'md',
      loading   = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      children,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={clsx(
          // base
          'inline-flex items-center justify-center font-semibold',
          'transition-all duration-200 active:scale-[0.97]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5BE3]/60',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
          'select-none whitespace-nowrap',
          // variant + size
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : leftIcon ? (
          <span className="flex-shrink-0">{leftIcon}</span>
        ) : null}

        {children}

        {!loading && rightIcon && (
          <span className="flex-shrink-0">{rightIcon}</span>
        )}
      </button>
    )
  }
)

Button.displayName = 'Button'