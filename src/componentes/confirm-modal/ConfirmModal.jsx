import "./ConfirmModal.css"

export default function ConfirmModal({ open, title, message, onConfirm, onCancel, confirmLabel = "Confirmar", cancelLabel = "Cancelar", danger = false }) {
  if (!open) return null

  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-header">
          <h2>{title}</h2>
        </div>
        <div className="confirm-body">
          <p>{message}</p>
        </div>
        <div className="confirm-footer">
          <button className="module-btn module-btn--outline" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            className={`module-btn ${danger ? "module-btn--danger" : "module-btn--primary"}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
