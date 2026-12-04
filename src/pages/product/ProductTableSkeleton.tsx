import './product.css'

export default function ProductTableSkeleton({ rowCount }: { rowCount: number }) {
  return (
    <>
      {Array.from({ length: rowCount }, (_, row) => (
        <tr key={row} aria-hidden="true">
          <td className="px-2 py-4">
            <div className="media-row">
              <span className="skeleton-avatar" />
              <div className="w-full min-w-0 max-w-40 space-y-1">
                <div className="skeleton-line-wrapper"><div className="h-3 w-full skeleton-line" /></div>
                <div className="skeleton-line-wrapper gap-1.5">
                  <div className="h-2.5 w-8 skeleton-line sm:w-19" />
                  <div className="h-2.5 w-12 skeleton-line" />
                </div>
              </div>
            </div>
            <div className="table-mobile-details">
              {[0, 1, 2, 3].map((field) => (
                <div key={field} className="min-w-0 text-caption">
                  <div className="skeleton-line-wrapper"><div className="skeleton-field-label" /></div>
                  <div className="skeleton-line-wrapper"><div className="skeleton-field-value" /></div>
                </div>
              ))}
            </div>
          </td>
          <td className="table-secondary"><div className="skeleton-field-value" /></td>
          <td className="table-secondary"><div className="h-3 w-20 max-w-full skeleton-line" /></td>
          <td className="table-secondary"><div className="h-3 w-12 skeleton-line" /></td>
          <td className="table-secondary"><div className="h-3 w-6 skeleton-line" /></td>
          <td className="product-table-actions">
            <div className="table-action-buttons">
              <span className="skeleton-edit-action" />
              <span className="skeleton-delete-action" />
            </div>
          </td>
        </tr>
      ))}
    </>
  )
}
