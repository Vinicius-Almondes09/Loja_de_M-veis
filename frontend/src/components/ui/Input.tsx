import { InputHTMLAttributes, forwardRef, useState, ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { clsx } from 'clsx'

// ─── Types ───────────────────────────────────────────────────────────────────

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?:      string
  error?:      string
  hint?:       string
  leftIcon?:   ReactNode
  rightIcon?:  ReactNode
  fullWidth?:  boolean
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      fullWidth = true,
      type = 'text',
      className,
      id,
      ...props
    },
    ref
  ) => {
    const [showPwd, setShowPwd] = useState(false)
    const isPassword = type === 'password'
    const inputType  = isPassword ? (showPwd ? 'text' : 'password') : type
    const inputId    = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className={clsx('flex flex-col gap-1.5', fullWidth && 'w-full')}>

        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className="text-[11px] font-bold tracking-[1.5px] text-[#4A6080] uppercase"
          >
            {label}
          </label>
        )}

        {/* Input wrapper */}
        <div className="relative">
          {/* Left icon */}
          {leftIcon && (
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A6080] pointer-events-none flex">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={clsx(
              'w-full h-[50px] rounded-[12px] bg-[rgba(255,255,255,0.05)]',
              'border border-[rgba(255,255,255,0.10)] text-[15px] text-[#E8EDF5]',
              'placeholder:text-[#4A6080]',
              'transition-all duration-200',
              'focus:border-[#2D5BE3] focus:shadow-[0_0_0_3px_rgba(45,91,227,0.18)] focus:outline-none',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error && 'border-[#D0021B] focus:border-[#D0021B] focus:shadow-[0_0_0_3px_rgba(208,2,27,0.15)]',
              leftIcon  ? 'pl-[44px]' : 'pl-4',
              (rightIcon || isPassword) ? 'pr-[44px]' : 'pr-4',
              className
            )}
            {...props}
          />

          {/* Right icon / password toggle */}
          {isPassword ? (
            <button
              type="button"
              onClick={() => setShowPwd(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4A6080] hover:text-[#8A9BC0] transition-colors"
              tabIndex={-1}
              aria-label={showPwd ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          ) : rightIcon ? (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4A6080] flex">
              {rightIcon}
            </span>
          ) : null}
        </div>

        {/* Error or hint */}
        {error ? (
          <p className="text-[12px] text-[#FF6B6B]">{error}</p>
        ) : hint ? (
          <p className="text-[12px] text-[#4A6080]">{hint}</p>
        ) : null}
      </div>
    )
  }
)

Input.displayName = 'Input'