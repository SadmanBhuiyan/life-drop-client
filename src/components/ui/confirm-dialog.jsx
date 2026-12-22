"use client";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true">
      <div className="modal-box max-w-md rounded-3xl">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="py-4 text-sm leading-relaxed text-base-content/70">
          {message}
        </p>
        <div className="modal-action">
          <button
            type="button"
            className="btn btn-ghost rounded-full"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-error rounded-full"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
      <button
        type="button"
        className="modal-backdrop"
        aria-label="Close confirmation dialog"
        onClick={onCancel}
        disabled={loading}
      />
    </div>
  );
}
