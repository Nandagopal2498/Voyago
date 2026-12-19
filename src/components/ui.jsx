import React from 'react';

export function Button({
  children,
  variant = 'default',
  disabled = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-medium text-sm transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55] focus-visible:ring-offset-2';

  const variants = {
    default:
      'bg-[#005C55] text-white hover:bg-[#0F766E] active:scale-[0.98] shadow-sm px-6 py-3 cursor-pointer dark:bg-[#0F766E] dark:hover:bg-[#005C55]',
    secondary:
      'bg-[var(--color-surface-card)] text-[var(--color-text-primary)] border border-[var(--color-outline-subtle)] hover:bg-[var(--color-surface-container)] px-5 py-2.5 cursor-pointer',
    disabled:
      'bg-[#EBEFED] text-[#6E7977] cursor-not-allowed px-6 py-3 dark:bg-[#1D2927] dark:text-[#6E7977]',
  };

  const appliedVariant = disabled ? variants.disabled : variants[variant] || variants.default;

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${appliedVariant} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Chip({
  children,
  selected = false,
  onClick,
  icon: Icon,
  className = '',
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-150 cursor-pointer border ${
        selected
          ? 'bg-[#005C55] text-white border-[#005C55] shadow-xs dark:bg-[#0F766E] dark:border-[#0F766E]'
          : 'bg-[var(--color-surface-card)] text-[var(--color-text-primary)] border-[var(--color-outline-subtle)] hover:border-[#005C55]/50 hover:bg-[var(--color-surface-container)]'
      } ${className}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span>{children}</span>
    </button>
  );
}

export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-2xl bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.25)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
