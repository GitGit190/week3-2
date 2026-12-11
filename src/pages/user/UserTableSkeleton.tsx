export default function UserTableSkeleton({ rowCount }: { rowCount: number }) {
  return (
    <>
      {Array.from({ length: rowCount }, (_, row) => (
        <tr key={row} aria-hidden="true" className="align-top">
          <td className="px-2 py-4">
            <div className="media-row">
              <span className="skeleton-avatar" />
              <div className="w-full min-w-0 max-w-40">
                <div className="skeleton-line-wrapper"><div className="user-skeleton-short-line skeleton-line" /></div>
                <div className="skeleton-line-wrapper text-caption"><div className="h-2.5 w-full skeleton-line" /></div>
              </div>
            </div>
            <div className="mt-3 ps-1 text-caption">
              <div className="skeleton-line-wrapper"><div className="h-2.5 w-36 max-w-full skeleton-line" /></div>
              <div className="mt-0.5 skeleton-line-wrapper"><div className="h-2.5 w-28 max-w-full skeleton-line" /></div>
            </div>
            <div className="table-mobile-details">
              {[0, 1, 2, 3].map((field) => (
                <div key={field} className="min-w-0">
                  <div className="skeleton-line-wrapper"><div className="skeleton-field-label" /></div>
                  <div className="skeleton-line-wrapper"><div className="skeleton-field-value" /></div>
                </div>
              ))}
            </div>
          </td>
          <td className="table-secondary space-y-2">
            <div className="h-3 w-40 max-w-full skeleton-line" />
            <div className="user-skeleton-short-line skeleton-line" />
          </td>
          <td className="table-secondary"><div className="h-3 w-12 max-w-full skeleton-line" /></td>
          <td className="table-secondary"><div className="h-3 w-24 max-w-full skeleton-line" /></td>
          <td className="table-secondary"><div className="h-3 w-6 skeleton-line" /></td>
          <td className="user-table-actions">
            <div className="table-action-buttons">
              <span className="skeleton-edit-action" />
              <span className="skeleton-delete-action" />
            </div>
            <div className="user-table-cart-action">
              <span className="h-9 w-[102px] rounded-md bg-accent-muted max-lg:w-8" />
            </div>
          </td>
        </tr>
      ))}
    </>
  )
}
