import type { ReactNode, Ref } from 'react'
import type { Virtualizer } from '@tanstack/react-virtual'

interface Props<Row> {
  rows: readonly Row[]
  bodyRef: Ref<HTMLTableSectionElement>
  virtualizer: Virtualizer<Window, HTMLTableRowElement>
  skeleton?: ReactNode
  renderCells: (row: Row) => ReactNode
}

function SpacerRow({ height }: { height: number }) {
  if (height <= 0) return null
  return (
    <tr aria-hidden="true">
      {/* A single cell sets the row height at every column breakpoint. */}
      <td className="border-0 p-0" style={{ height }} />
    </tr>
  )
}

export default function VirtualTableBody<Row>({ rows, bodyRef, virtualizer, skeleton, renderCells }: Props<Row>) {
  const virtualRows = virtualizer.getVirtualItems()
  const scrollMargin = virtualizer.options.scrollMargin
  const top = (virtualRows[0]?.start ?? scrollMargin) - scrollMargin
  const bottom = virtualizer.getTotalSize() - ((virtualRows.at(-1)?.end ?? scrollMargin) - scrollMargin)

  return (
    <tbody ref={bodyRef} className={skeleton ? 'divided-rows skeleton-pulse' : undefined}>
      {skeleton}
      <SpacerRow height={top} />
      {virtualRows.map(({ index, key }) => (
        <tr
          key={key}
          data-index={index}
          ref={virtualizer.measureElement}
          className={index === rows.length - 1 ? 'align-top hover:bg-surface-hover' : 'virtual-table-row align-top hover:bg-surface-hover'}
        >
          {renderCells(rows[index])}
        </tr>
      ))}
      <SpacerRow height={bottom} />
    </tbody>
  )
}
