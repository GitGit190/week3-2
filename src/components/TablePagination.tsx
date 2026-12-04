import LeftIcon from '../assets/left.svg?react'
import RightIcon from '../assets/right.svg?react'

interface Props {
  label: string
  page: number
  pageCount: number
  offset: number
  visibleCount: number
  total: number
  disabled: boolean
  onPageChange: (page: number) => void
}

const buttonClass = 'grid size-7 place-items-center rounded-full bg-accent-muted text-brand hover:bg-divider disabled:opacity-45'

export default function TablePagination({ label, page, pageCount, offset, visibleCount, total, disabled, onPageChange }: Props) {
  const range = visibleCount ? `${offset + 1}–${offset + visibleCount}` : '0–0'

  return (
    <nav aria-label={label} className="flex items-center gap-2 text-body-sm whitespace-nowrap">
      <button type="button" className={buttonClass} aria-label="Previous page" disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>
        <LeftIcon aria-hidden="true" focusable="false" className="size-4" />
      </button>
      <span>{range}</span>
      <button type="button" className={buttonClass} aria-label="Next page" disabled={disabled || page >= pageCount} onClick={() => onPageChange(page + 1)}>
        <RightIcon aria-hidden="true" focusable="false" className="size-4" />
      </button>
      <span className="text-text-muted">/ {total}</span>
    </nav>
  )
}
