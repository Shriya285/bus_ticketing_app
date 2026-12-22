export default function ConfirmModal({ title, children, confirmLabel, danger, busy, onConfirm, onClose }) {
  return (
    <div className="overlay">
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <h3>{title}</h3>
        <div className="muted">{children}</div>
        <div className="row end">
          <button className="btn ghost" onClick={onClose} disabled={busy}>Go back</button>
          <button className={`btn ${danger ? "danger" : ""}`} onClick={onConfirm} disabled={busy}>
            {busy ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
