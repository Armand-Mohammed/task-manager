type TaskPaginationProps = {
  page: number
  totalPages: number
  totalItems: number
  onPageChange: (page: number) => void
}

export function TaskPagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
}: TaskPaginationProps) {
  if (totalItems === 0 || totalPages <= 1) {
    return null
  }

  return (
    <div className="pagination-bar" aria-label="Task pagination">
      <p>
        Page {page} of {totalPages}
      </p>
      <div className="pagination-actions">
        <button
          type="button"
          className="button button-secondary"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          Previous
        </button>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next
        </button>
      </div>
    </div>
  )
}
