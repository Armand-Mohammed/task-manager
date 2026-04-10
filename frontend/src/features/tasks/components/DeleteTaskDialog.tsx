type DeleteTaskDialogProps = {
  taskTitle: string
  isDeleting: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteTaskDialog({
  taskTitle,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteTaskDialogProps) {
  return (
    <div className="dialog-backdrop" role="presentation">
      <div
        className="dialog-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-task-title"
      >
        <p className="dialog-kicker">Delete task</p>
        <h3 id="delete-task-title">Remove "{taskTitle}"?</h3>
        <p className="dialog-copy">
          This action cannot be undone. The task will be removed from the list
          immediately.
        </p>
        <div className="dialog-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button button-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete task'}
          </button>
        </div>
      </div>
    </div>
  )
}
